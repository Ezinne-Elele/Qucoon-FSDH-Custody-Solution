const crypto = require('crypto');

const algorithm = 'aes-256-gcm';
const keyLength = 32;
const ivLength = 16;
const saltLength = 64;
const tagLength = 16;
const tagPosition = saltLength + ivLength;
const encryptedPosition = tagPosition + tagLength;

const getKey = (salt) => {
  const encryptionKey = process.env.ENCRYPTION_KEY || 'default-key-change-in-production-32chars';
  return crypto.pbkdf2Sync(encryptionKey, salt, 100000, keyLength, 'sha512');
};

const encrypt = (text) => {
  if (!text) return null;
  
  const iv = crypto.randomBytes(ivLength);
  const salt = crypto.randomBytes(saltLength);
  const key = getKey(salt);
  
  const cipher = crypto.createCipheriv(algorithm, key, iv);
  
  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  
  const tag = cipher.getAuthTag();
  
  return salt.toString('hex') + iv.toString('hex') + tag.toString('hex') + encrypted;
};

const decrypt = (encryptedData) => {
  if (!encryptedData) return null;
  
  const salt = Buffer.from(encryptedData.slice(0, saltLength * 2), 'hex');
  const iv = Buffer.from(encryptedData.slice(saltLength * 2, tagPosition), 'hex');
  const tag = Buffer.from(encryptedData.slice(tagPosition, encryptedPosition), 'hex');
  const encrypted = encryptedData.slice(encryptedPosition);
  
  const key = getKey(salt);
  
  const decipher = crypto.createDecipheriv(algorithm, key, iv);
  decipher.setAuthTag(tag);
  
  let decrypted = decipher.update(encrypted, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  
  return decrypted;
};

module.exports = { encrypt, decrypt };

