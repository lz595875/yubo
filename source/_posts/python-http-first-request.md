---
title: Python 发出请求以后，发生了什么？
date: 2026-11-21 20:00:00
description: 用一段 Requests 代码看清状态码、超时和 JSON 解析各自负责什么。
cover: /art/tokyo-day.webp
categories:
  - 编程
tags:
  - Python
  - HTTP
---

写爬虫时，最容易把「收到响应」和「拿到了需要的数据」混在一起。把请求过程拆成几步，失败时就能看出应该查网络、接口还是解析逻辑。

## 先把请求过程拆开

```python
import requests

response = requests.get(
    "https://api.github.com/repos/hexojs/hexo",
    timeout=(3, 10),
)
response.raise_for_status()
data = response.json()
print(data["full_name"])
```

1. `get()` 发起 HTTP 请求。这里分别设置连接超时和读取超时。读取超时衡量的是等待下一批数据的时间。
2. `raise_for_status()` 会在 4xx 或 5xx 响应上抛出异常。这样可以在读取正文前处理 HTTP 错误。
3. `json()` 尝试把响应体解析成 Python 对象。状态码为 200 的网页也可能返回 HTML，所以这一步仍可能失败。

## 失败时先看哪几项？

先记录 URL、状态码和 `Content-Type`。遇到 429 时，检查服务的限流说明和 `Retry-After`。遇到 JSON 解析失败时，查看正文开头是不是 HTML 错误页。最后再核对返回的数据结构，确认需要的字段是否存在。

把这些信息放在错误日志里，下次遇到请求失败就有具体线索。
