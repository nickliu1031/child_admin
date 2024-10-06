module.exports = {
    apps: [{
        name: "child_admin",
        script: "./server.bundle.js",
        cwd: "./",
        watch: false,
        exec_mode: "fork", //cluster , default:fork
        error_file: "./child_admin/error.log",
        max_memory_restart: "128M",
        env: {
            NODE_ENV: "production",
        }
    }]
}