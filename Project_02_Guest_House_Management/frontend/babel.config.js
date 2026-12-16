module.exports = (api) => ({
  presets: [
    '@babel/preset-env',
    ['@babel/preset-react', { runtime: 'automatic', development: api.env('development') }],
  ],
});
