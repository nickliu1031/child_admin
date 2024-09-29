const path = require('path');
const CopyWebpackPlugin = require('copy-webpack-plugin');

module.exports = {
    mode: 'production',
    entry: './server.js',
    target: 'node',
    output: {
        path: path.resolve(__dirname, 'dist'),
        filename: 'server.bundle.js'
    },
    // 不打包Node.js內建模塊，如fs、path等
    externals: [/node_modules/],
    module: {
        rules: [
            // 可以在這裡添加其他規則
        ]
    },
    plugins: [
        new CopyWebpackPlugin({
            patterns: [
                {
                    from: 'config.json',
                    to: './'
                },
                {
                    from: 'ecosystem.config.js',
                    to: './'
                },
                {
                    from: 'www',
                    to: 'www'
                }
            ]
        })
    ]
};
