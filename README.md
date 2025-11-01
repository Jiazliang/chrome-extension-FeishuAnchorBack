# 飞书跳转回退

一个Chrome扩展插件，用于增强飞书文档的跳转导航功能，使其能够支持后退操作。

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Version](https://img.shields.io/badge/version-1.0-green.svg)

## 功能描述

- 拦截飞书文档中的跳转链接点击事件（包括标准锚点链接和飞书内嵌链接）
- 记录点击跳转前的滚动位置
- 使用浏览器历史状态管理实现后退时恢复滚动位置
- 提供平滑的滚动体验
- 支持多种滚动容器的位置检测和恢复

## 安装方法

1. 下载或克隆此仓库到本地
2. 打开Chrome浏览器，进入 `chrome://extensions/`
3. 开启右上角的"开发者模式"
4. 点击"加载已解压的扩展程序"
5. 选择本项目所在的文件夹

## 使用方法

1. 在飞书文档中打开包含跳转链接的页面
2. 点击任何跳转链接（包括标准锚点链接和飞书内嵌链接）
3. 页面会平滑滚动到目标位置
4. 点击浏览器的后退按钮，页面会平滑滚动回到之前的位置

**调试功能**：
- 在浏览器控制台中执行 `testFeishuAnchorBack()` 可以测试插件功能
- 控制台会显示位置记录和恢复的详细信息

## 工作原理

1. 插件通过内容脚本监听页面中的跳转链接点击事件
2. 当用户点击跳转链接时：
   - 检测并记录当前滚动位置（支持多种滚动容器）
   - 使用 `history.pushState()` 添加新的历史记录
   - 平滑滚动到目标跳转位置
   - 验证历史记录是否正确创建，失败则重新创建
3. 当用户点击后退按钮时：
   - 监听 `popstate` 事件
   - 从历史记录状态中获取之前记录的滚动位置
   - 在多种滚动容器中恢复滚动位置
   - 验证位置是否正确恢复，不准确时显示警告

## 文件说明

- `manifest.json`: 插件配置文件
- `content.js`: 核心功能实现脚本
- `README.md`: 说明文档
- `icon16.png`: 16x16像素插件图标
- `icon48.png`: 48x48像素插件图标
- `icon128.png`: 128x128像素插件图标

## 支持的网站

支持飞书文档页面：
- `https://*.feishu.cn/*`

如需支持其他域名，可以在 `manifest.json` 中修改 `matches` 字段。

## 注意事项

- 此插件仅在飞书文档页面生效
- 插件不会收集或传输任何用户数据
- 插件完全在本地运行

## 许可证

MIT License

Copyright (c) 2023 飞书跳转回退

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.