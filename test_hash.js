function hashPassword(password) {
  var secret = 'default_secret';
  var crypto = require('crypto');
  var hmac = crypto.createHmac('sha256', secret);
  hmac.update(password.toString().trim());
  return hmac.digest('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
console.log(hashPassword("mypassword"));
