# asl-search

## Setup

Start an elasticsearch instance:

```
docker run -d --name elasticsearch -p 9200:9200 -e "discovery.type=single-node" elasticsearch:7.8.0
```

The indexer sends typeless bulk requests compatible with Elasticsearch 7 and
OpenSearch. AWS endpoints use `AWS_ES_ENDPOINT` and `AWS_REGION`; set
`AWS_ES_KEY` and `AWS_ES_SECRET` for static credentials, or leave them unset to
use the AWS credential chain. Local endpoints use `ELASTIC_NODE`.

`--reset` deletes and recreates the indexes before indexing. A failed rebuild
can leave them incomplete: deploy the updated search image, rerun the full
rebuild, and confirm the job succeeds before relying on search.

Index all known models:

```
bin/indexer all
```

Index a specific model:

```
bin/indexer <model>
```

e.g.

```
bin/indexer profiles
```

Search:

```
bin/search -i <model> <searchterm>
```

e.g.

```
bin/search -i profiles dr
```
