const { Client, Connection, Transport } = require('@elastic/elasticsearch');
const aws4 = require('aws4');
const { defaultProvider } = require('@aws-sdk/credential-provider-node');

// Signs every request with SigV4 using whatever credentials getCredentials() currently returns.
const createAwsConnection = (region, getCredentials) => {
  return class AwsConnection extends Connection {
    request(params, callback) {
      const path = params.querystring ? `${params.path}?${params.querystring}` : params.path;
      const url = new URL(this.url.href);

      const opts = {
        method: params.method,
        path: path,
        body: params.body,
        headers: {
          ...params.headers,
          'host': url.host
        },
        service: 'es',
        region,
        hostname: url.hostname
      };

      aws4.sign(opts, getCredentials());
      params.headers = opts.headers;
      return super.request(params, callback);
    }
  };
};

function normaliseRequestArgs([params, options, callback]) {
  if (typeof options === 'function') {
    return {params, options: {}, callback: options};
  }

  if (typeof params === 'function' || params == null) {
    return {params: {}, options: {}, callback: params};
  }

  return {params, options: options || {}, callback};
}

// Fetches fresh credentials (cached by the AWS SDK until they near expiry) before each request,
// so temporary credentials such as EKS Pod Identity keep working after they rotate.
const createRefreshingTransport = (refresh) => {
  return class AwsTransport extends Transport {
    // noinspection JSCheckFunctionSignatures
    request(...args) {
      const { params, options, callback } = normaliseRequestArgs(args);

      if (typeof callback === 'function') {
        let aborted = false;
        let inner = null;
        refresh()
          .then(() => {
            if (!aborted) {
              inner = super.request(params, options, callback);
            }
          })
          .catch(err => callback(err));
        return {
          abort: () => {
            aborted = true;
            if (inner) {
              inner.abort();
            }
          }
        };
      }

      const result = refresh().then(() => super.request(params, options));
      result.abort = () => {};
      return result;
    }
  };
};

const createESClient = async (options, { credentialProvider = defaultProvider } = {}) => {
  // Static keys (as used on ACP): behaviour unchanged.
  if (options.aws.credentials.key) {
    console.log('creating AWS client with static credentials');

    const awsCredentials = {
      accessKeyId: options.aws.credentials.key,
      secretAccessKey: options.aws.credentials.secret
    };

    return new Client({
      ...options.aws.client,
      Connection: createAwsConnection(options.aws.region, () => awsCredentials)
    });
  }

  // No static keys but an AWS endpoint (Core Cloud): use the AWS SDK credential chain,
  // which picks up EKS Pod Identity / IRSA / instance roles and includes the session token.
  if (options.aws.client.node) {
    console.log('creating AWS client with the AWS SDK credential chain');

    const provider = credentialProvider();
    let current = null;
    const refresh = async () => {
      current = await provider();
    };

    return new Client({
      ...options.aws.client,
      Connection: createAwsConnection(options.aws.region, () => current),
      Transport: createRefreshingTransport(refresh)
    });
  }

  console.log('no AWS vars set, creating local client');
  return new Client(options.local.client);
};

module.exports = {
  createESClient
};
