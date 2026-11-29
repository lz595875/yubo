# 余波 · AFTERSIGNAL

一个使用 Hexo 8 和Sakura 主题的中文静态博客。配图、字体、样式和脚本随源码分发。文章目录、搜索索引与 RSS 在构建时生成，封面切换、图集筛选与放大、随机阅读和配色切换在浏览器中运行。部署只需要能提供静态文件的 HTTP 服务。

## 在本地运行

使用 **Node.js 24 LTS**（Hexo 的最低版本要求是 Node.js 20.19.0）和 Node.js 自带的 npm。解压后在含有 `package.json` 的项目目录中执行：

```bash
npm ci
npm run dev
```

在浏览器打开 [http://localhost:4000](http://localhost:4000)。若已经把 `_config.yml` 中的 `url` 改成带子路径的线上地址，预览时可创建包含 `url: http://localhost:4000` 和 `root: /` 的 `_config.local.yml`，再运行 `npm run dev -- --config _config.yml,_config.local.yml`。

生成用于部署的文件：

```bash
npm run clean
npm run build
```

生成目录为 `dist/`。用 HTTP 服务浏览该目录，搜索会读取同源的 `search.json`。

## 写文章与维护主题

| 位置 | 用途 |
| --- | --- |
| `source/_posts/` | Markdown 文章及标题、日期、分类和标签 |
| `source/about/index.md` | 关于页 |
| `themes/Sakura/` | Sakura 主题配置、EJS 模板、搜索索引生成器和前端资源 |
| `source/_data/gallery.yml` 和 `source/art/` | 图集信息、作品来源与插画文件 |
| `_config.yml` | 站名、作者、时区、站点地址、链接格式和输出目录 |
| `scaffolds/` | 新文章、新页面与草稿模板 |
| `package.json` 和 `package-lock.json` | 构建命令与锁定的 npm 依赖 |

运行 `npx hexo new my-first-note` 创建一篇文章，打开生成的 `source/_posts/my-first-note.md`，修改标题并填写正文。可在头部设置 `description`、`categories`、`tags` 和 `cover`。把文章图片放到 `source/images/`，封面可写作 `cover: /images/example.webp`。文章正文里的站内链接可使用 Hexo 的 `url_for` 标签，避免迁移到子路径后链接失效。

文章链接使用 `notes/:title/`，其中 `:title` 取自文件名。迁移时保留文件名和 `permalink`，即可保留原来的文章路径。更换域名时，在旧域名可管理的情况下可配置重定向。

## 部署到 GitHub Pages

1. 将解压后的项目提交到选定 GitHub 仓库的默认分支。把包含 `package.json`、`_config.yml` 和 `.github/` 的目录作为仓库根目录。确保隐藏目录 `.github/` 一并提交。
2. 在 **Settings → Pages → Build and deployment** 中，将 **Source** 设为 **GitHub Actions**。如需自定义域名，在 Pages 的 **Custom domain** 中设置并完成 DNS 配置。
3. 在 **Actions → Deploy Hexo to GitHub Pages → Run workflow** 中选默认分支并运行。此工作流仅手动触发，首次上传源代码及后续提交都不会自动发布。部署完成后可从运行详情打开站点，每次发布更新时手动再运行一次。

工作流根据 GitHub Pages 返回的地址设置 Hexo 的 `url` 和 `root`。例如项目仓库 `yubo` 的站点前缀是 `/yubo/`，账号站点或自定义域名的前缀是 `/`。工作流上传 `dist/` 作为 Pages 构建产物，无需将生成文件提交到仓库。

[Hexo 的 GitHub Pages 部署文档](https://hexo.io/docs/github-pages) · [GitHub Pages 自定义工作流文档](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)

## 部署到 Cloudflare Pages

在 Cloudflare 的 **Workers & Pages** 创建 **Pages** 项目并连接源码仓库。项目在仓库根目录时，保留默认的根目录；填入以下构建设置：

| 设置 | 值 |
| --- | --- |
| Production branch | `main` 或你的默认分支 |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Node.js 版本 | 构建环境变量 `NODE_VERSION=24` |

把 `_config.yml` 的 `url` 改为项目分配的 `https://项目名.pages.dev` 或绑定的自定义域名，并设置 `root: /`。Git 集成会从生产分支构建，提交配置即可触发部署。也可以在本地构建后，通过 Pages 的直接上传方式上传 `dist/`。

[Cloudflare Pages 的 Hexo 部署文档](https://developers.cloudflare.com/pages/framework-guides/deploy-a-hexo-site/)

## 部署到自建服务器

1. 将 `_config.yml` 的 `url` 改成你的域名，例如 `https://blog.example.com`。
2. 本地依次执行 `npm ci`、`npm run clean` 和 `npm run build`，将 **`dist/` 的全部内容** 上传到服务器的站点文档根目录，比如 `/var/www/yubo`。
3. 在 Nginx 的站点配置中指定该目录。下例是 HTTP 配置，可在服务器或反向代理上为正式域名配置 HTTPS。

```nginx
server {
    listen 80;
    server_name blog.example.com;
    root /var/www/yubo;
    index index.html;

    location / {
        try_files $uri $uri/ =404;
    }
}
```

如果使用 `https://example.com/yubo/` 这样的地址，在构建前同时设置 `url: https://example.com/yubo/` 和 `root: /yubo/`，并将 `dist/` 内容放在服务器站点根目录下的 `yubo/` 子目录。更新部署时，用一次完整构建的输出替换站点内容，避免已删除的文章仍能通过旧链接访问。

部署后检查首页、归档、单篇文章、图集、搜索和 `rss.xml`。Node.js 仅用于构建，服务器可以直接提供已经生成的文件。

[Nginx 静态文件文档](https://docs.nginx.com/nginx/admin-guide/web-server/serving-static-content/)

## 主题、插画与字体

Sakura 源码来自 [honjun/hexo-theme-sakura](https://github.com/honjun/hexo-theme-sakura)，修改说明与原许可证见 `themes/Sakura/UPSTREAM.md` 和 `themes/Sakura/LICENSE`。

图集作品来自 [Public Domain Pictures](https://www.publicdomainpictures.net/)，按各自页面标注为 CC0。查看 `source/_data/gallery.yml` 或网站图集中的作者与作品页链接。修改 `themes/Sakura/_config.yml` 中的 `covers` 可以调整首页封面。

标题字体是 Noto Serif CJK SC Bold 的本地子集。许可证见 `themes/Sakura/source/fonts/LICENSE.txt`。新增标题中的其他字符由系统字体补齐。
