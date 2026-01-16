const { getDefaultConfig } = require('expo/metro-config');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

// Add 'lottie' to asset extensions
config.resolver.assetExts.push('lottie');

module.exports = config;