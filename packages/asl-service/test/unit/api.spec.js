const Api = require('../../api');
const requestApi = require('../../lib/api');
const assert = require('assert');

describe('api', () => {

  it('can initialise without error', () => {
    assert.doesNotThrow(() => Api({}));
  });

  describe('path safety', () => {
    const api = requestApi('http://127.0.0.1:1');

    const unsafe = [
      '/asru-profile/confirm-email/../../search/establishment/91/places',
      '/asru-profile/confirm-email%2F..%2F..%2Fsearch',
      '/asru-profile/confirm-email%2f..%2f..%2fsearch',
      '/asru-profile/%252e%252e/search',
      '/asru-profile/%2e%2e/search',
      '/asru-profile/..\\search',
      '/asru-profile/%5c..%5csearch',
      '/asru-profile/x?y=z',
      '/asru-profile/x#y',
      '/asru-profile/%',
      '/asru-profile/./x'
    ];

    unsafe.forEach(path => {
      it(`rejects ${path}`, () => {
        return api(path).then(
          () => assert.fail('should have rejected'),
          err => assert.equal(err.status, 404)
        );
      });
    });

    it('does not reject ordinary paths', () => {
      return api('/establishment/91/profile/3e6cc3dc-32a6-424e-869d-56e630fcccce/pil/a..b').then(
        () => assert.fail('no server running'),
        err => assert.notEqual(err.status, 404)
      );
    });
  });

});
