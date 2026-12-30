# Squeeze Beat

跟着音乐节拍做夹紧 / 放松练习，支持 Mac 和 iPhone。用 [Native Shell](https://nsh.dev) 编写。

## 安装 Mac 版

需要 Apple 芯片和 macOS 14 以上。从 [Releases](https://github.com/muse-z/squeeze-beat/releases/latest) 下载 `.tar.gz`，解压后把 `Squeeze Beat.app` 拖进"应用程序"。

应用没有经过 Apple 公证，第一次打开会被拦下：到"系统设置 → 隐私与安全性"点"仍要打开"。

## 开发

需要 nsh 0.12.0。

```sh
nsh run                 # Mac
nsh run --target ios    # iPhone 模拟器，需要 Xcode
nsh check && nsh test
```

## 发布更新

应用启动时和之后每 6 小时检查一次最新的 GitHub Release，下载后在非播放状态提示更新。

1. 在 `nsh.json` 里调高 `version` 和 `build`（`build` 每次都要加），写好 `CHANGES.md`。
2. 提交并推送 `main`。
3. 运行 `tools/release.sh` 试构建，没问题再运行 `tools/release.sh --publish`。

界面、逻辑、图片和音频的改动，Mac 和 iPhone 都能热更新。图标、应用名、权限和 NSH 版本的改动需要新的安装包：Mac 会自己替换，iPhone 要重新安装。

签名密钥在 `~/.nsh-keys/squeeze-beat`，不在仓库里。丢了它，已安装的应用就再也收不到更新。
