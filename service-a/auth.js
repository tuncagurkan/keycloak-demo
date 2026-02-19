const jwt = require('express-jwt');
const jwksRsa = require('jwks-rsa');

const KEYCLOAK_URL = process.env.KEYCLOAK_URL || 'http://localhost:8080';
const REALM = process.env.REALM || 'test-realm';

const checkJwt = jwt({
  secret: jwksRsa.expressJwtSecret({
    cache: true,
    rateLimit: true,
    jwksUri: `${KEYCLOAK_URL}/realms/${REALM}/protocol/openid-connect/certs`
  }),
//  audience: 'service-a',
  issuer: `http://localhost:8080/realms/${REALM}`,  // localhost ile token aldın
  algorithms: ['RS256']
});


module.exports = { checkJwt };
