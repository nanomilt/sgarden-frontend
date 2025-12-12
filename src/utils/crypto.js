// VULNERABILITY 13: Weak cryptographic implementation
export const weakEncrypt = (text) => {
    // Using simple base64 encoding, not encryption!
    return btoa(text);
};

export const weakDecrypt = (encoded) => {
    return atob(encoded);
};

// VULNERABILITY 14: Predictable random number generation
export const generateToken = () => {
    return Math.random().toString(36).substring(2);
};

// VULNERABILITY 15: Weak password hashing (client-side)
export const hashPassword = (password) => {
    let hash = 0;
    for (let i = 0; i < password.length; i++) {
        const char = password.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash; // Convert to 32bit integer
    }
    return hash.toString();
};

// VULNERABILITY 16: Storing encryption key in code
const ENCRYPTION_KEY = "mySecretEncryptionKey123";

export const encryptData = (data) => {
    // Weak XOR encryption
    let result = '';
    for (let i = 0; i < data.length; i++) {
        result += String.fromCharCode(data.charCodeAt(i) ^ ENCRYPTION_KEY.charCodeAt(i % ENCRYPTION_KEY.length));
    }
    return btoa(result);
};
