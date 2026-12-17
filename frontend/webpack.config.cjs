const path = require('node:path');
const webpack = require('webpack');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const dotenv = require('dotenv');

// Load frontend/.env for local development and production builds.
dotenv.config({ path: path.resolve(__dirname, '.env') });

const apiUrl = process.env.REACT_APP_API_URL || '/api';
const googleClientId = process.env.REACT_APP_GOOGLE_CLIENT_ID || '';

module.exports = (env, argv) => {
  const isProduction = argv.mode === 'production';

  return {
    mode: isProduction ? 'production' : 'development',
    entry: path.resolve(__dirname, 'src/main.jsx'),
    output: {
      path: path.resolve(__dirname, 'dist'),
      filename: isProduction ? 'assets/[name].[contenthash:8].js' : 'assets/[name].js',
      chunkFilename: isProduction ? 'assets/[name].[contenthash:8].chunk.js' : 'assets/[name].chunk.js',
      publicPath: '/',
      clean: true
    },
    devtool: isProduction ? false : 'cheap-module-source-map',
    resolve: {
      extensions: ['.js', '.jsx', '.json']
    },
    module: {
      rules: [
        {
          test: /\.[jt]sx?$/i,
          include: path.resolve(__dirname, 'src'),
          use: {
            loader: 'babel-loader',
            options: {
              cacheDirectory: true,
              presets: [
                ['@babel/preset-env', { targets: 'defaults' }],
                ['@babel/preset-react', { runtime: 'automatic' }]
              ]
            }
          }
        },
        {
          test: /\.css$/i,
          use: ['style-loader', 'css-loader']
        },
        {
          test: /\.(png|jpe?g|gif|svg|webp|woff2?)$/i,
          type: 'asset/resource',
          generator: { filename: 'assets/[name].[contenthash:8][ext]' }
        }
      ]
    },
    plugins: [
      new HtmlWebpackPlugin({
        template: path.resolve(__dirname, 'index.html'),
        inject: 'body',
        scriptLoading: 'defer'
      }),
      new webpack.DefinePlugin({
        __APP_API_URL__: JSON.stringify(apiUrl),
        __GOOGLE_CLIENT_ID__: JSON.stringify(googleClientId)
      })
    ],
    optimization: {
      splitChunks: { chunks: 'all' },
      runtimeChunk: 'single'
    },
    ...(isProduction ? {} : {
      devServer: {
        host: '127.0.0.1',
        port: 5173,
        hot: true,
        open: false,
        allowedHosts: 'auto',
        historyApiFallback: true,
        static: false,
        client: { overlay: { errors: true, warnings: false } },
        proxy: [
          {
            context: ['/api', '/media'],
            target: 'http://127.0.0.1:5000',
            changeOrigin: true
          }
        ]
      }
    })
  };
};
