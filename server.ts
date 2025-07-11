import { APP_BASE_HREF } from '@angular/common';
import { CommonEngine } from '@angular/ssr';
import express from 'express';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';
import AppServerModule from './src/main.server';
import { createProxyMiddleware } from 'http-proxy-middleware'; // 加入 proxy middleware

// The Express app is exported so that it can be used by serverless Functions.
export function app(): express.Express {
  const server = express();
  server.disable('x-powered-by');

  // server.use(bodyParser.json({ limit: '200mb' }));
  // server.use(bodyParser.urlencoded({ limit: '200mb', extended: true }));

  const serverDistFolder = dirname(fileURLToPath(import.meta.url));
  const browserDistFolder = resolve(serverDistFolder, '../browser');
  const indexHtml = join(serverDistFolder, 'index.server.html');

  const commonEngine = new CommonEngine();

  server.set('view engine', 'html');
  server.set('views', browserDistFolder);

  // 首先處理 API 代理
  server.use(
    '/admin/api',
    createProxyMiddleware({
      target: 'http://localhost:3000', // Backend API server
      changeOrigin: true,
      pathRewrite: {'^/admin/api': ''}
    })
  );

  // 新增：處理影片等靜態檔案代理
  server.use(
    '/admin/uploads',
    createProxyMiddleware({
      target: 'http://localhost:3000', // 指向你的 NestJS 伺服器
      changeOrigin: true,
      pathRewrite: {
        '^/admin/uploads': '/uploads', // 轉發時去掉 /child
      },
    })
  );

  // 然後處理靜態資源
  server.use('/admin/assets', express.static(join(browserDistFolder, 'assets'), {
    setHeaders: (res, path) => {
      if (path.endsWith('.pdf')) {
        res.setHeader('Content-Type', 'application/pdf');
      }
    }
  }));

  // Example Express Rest API endpoints
  // server.get('/api/**', (req, res) => { });
  // Serve static files from /browser

  server.get('/admin', express.static(browserDistFolder, {
    maxAge: '1y', // 設定靜態資源的快取時間為 1 年
    index: false, // 禁止自動返回 index.html
  }));

  // 處理帶有副檔名的靜態檔案請求
  server.get('/admin/*', (req, res, next) => {
    if (req.path.includes('.')) {
      const staticFilePath = req.path.replace('/admin', '');
      const filePath = join(browserDistFolder, staticFilePath);

      res.sendFile(filePath, (err) => {
        if (err) {
          next(); // 若檔案不存在，則繼續交給 Angular SSR 處理
        }
      });
    } else {
      next(); // 不是靜態檔案請求，交給 Angular SSR 處理
    }
  });

  // 动态调整路径，处理静态文件请求
  // server.get('/admin/*', (req, res, next) => {
  //   const staticFilePath = req.path.replace('/admin', ''); // 去掉 /child 前缀
  //   const filePath = join(browserDistFolder, staticFilePath);

  //   // 检查文件是否存在
  //   if (req.path.includes('.') && filePath.startsWith(browserDistFolder)) {
  //     res.sendFile(filePath, (err) => {
  //       if (err) {
  //         next(); // 如果文件不存在，继续交由 Angular SSR 处理
  //       }
  //     });
  //   } else {
  //     next(); // 将请求交给 Angular SSR 处理
  //   }
  // });

  // 最後處理 Angular SSR 路由

  server.get('/admin/*', (req, res, next) => {
    const { protocol, originalUrl, baseUrl, headers } = req;

    // 添加必要的驗證邏輯，確保 session/cookie 被正確處理
    commonEngine
      .render({
        bootstrap: AppServerModule,
        documentFilePath: indexHtml,
        url: `${protocol}://${headers.host}${originalUrl}`,
        publicPath: browserDistFolder,
        providers: [{ provide: APP_BASE_HREF, useValue: baseUrl }],
      })
      .then((html) => res.send(html))
      .catch((err) => next(err));
  });

  return server;

  // All regular routes use the Angular engine
  // server.get('/admin/*', (req, res, next) => {
  //   const { protocol, originalUrl, baseUrl, headers } = req;

  //   commonEngine
  //     .render({
  //       bootstrap: AppServerModule,
  //       documentFilePath: indexHtml,
  //       url: `${protocol}://${headers.host}${originalUrl}`,
  //       publicPath: browserDistFolder,
  //       providers: [{ provide: APP_BASE_HREF, useValue: baseUrl }],
  //     })
  //     .then((html) => res.send(html))
  //     .catch((err) => next(err));
  // });

  // return server;
}

function run(): void {
  const port = process.env['PORT'] || 4201;

  // Start up the Node server
  const server = app();
  server.listen(port, () => {
    console.log(`Node Express server listening on http://localhost:${port}`);
  });
}

run();
