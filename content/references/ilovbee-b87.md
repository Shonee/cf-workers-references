---
schema_version: 1
id: ilovbee-b87
title: iLovBee B87 机械键盘
summary: 用拨杆选择连接方式，用 Fn 切换设备和系统；查电量、调背光，或把旋钮映射为屏幕亮度键。
lang: zh-CN
category: hardware
version: B87 三模旋钮版（USB / 2.4G / 蓝牙）
tags: [机械键盘, 蓝牙, 快捷键, VIA]
aliases: [B87, ilovbee, 大黄蜂, 多媒体旋钮, 蓝牙配对, 屏幕亮度]
status: reviewed
visibility: public
updated_at: "2026-12-01"
last_verified_at: null
sources:
  - {id: faq, url: "https://en.ilovbee.com/support/questions/", label: ilovbee 官方 FAQ}
  - {id: manuals, url: "https://en.ilovbee.com/support/book/", label: ilovbee 官方手册入口}
  - {id: manual, url: "https://device.report/manual/13334180", label: B87 用户手册}
  - {id: keys, url: "https://manuals.plus/m/0c5a9b04da84836a7d7fb2ac3affe36f13c2e1aa596946d37ffed603dc7b9654", label: B87 手册 · 旋钮与多媒体键}
  - {id: qmk, url: "https://docs.qmk.fm/keycodes#media-keys", label: QMK 多媒体键码}
  - {id: via, url: "https://usevia.app/", label: VIA 网页配置器}
  - {id: twinkle, url: "https://twinkletray.com/", label: Twinkle Tray 显示器亮度控制}
---

# iLovBee B87 机械键盘

## 连接与配对

### 用拨杆选择连接方式
<!--ref:card {"id":"connect","kind":"comparison","priority":95,"width":"normal","source_ids":["faq","manuals","manual"]} -->

| 拨杆 | 模式 | 第一次使用 |
| --- | --- | --- |
| 中间 · 线缆图标 | USB 有线 | 用 USB-C 数据线连接电脑 |
| B | 蓝牙 | 长按一个蓝牙通道键组合，等待配对 |
| G | 2.4G | 插入随附 USB 接收器，出厂已配对 |

### 配对蓝牙并切换三台设备
<!--ref:card {"id":"bluetooth","kind":"steps","priority":90,"width":"normal","source_ids":["manual"]} -->

1. 拨到 **B**。按住 `Fn + Q` 约 3 秒，等 Q 键快闪。
2. 在电脑或平板的蓝牙列表中选择 **ilovbee B87**，输入几个字符验证连接。
3. 在另外两台设备上分别用 `Fn + W`、`Fn + E` 重复配对。

**短按切换，长按配对。** 例如电脑存在 Q、平板存在 W，短按 `Fn + W` 即可切到平板。

## 系统、旋钮与灯光

### 切换系统键位和查看电量
<!--ref:card {"id":"system-battery","kind":"comparison","priority":95,"width":"normal","source_ids":["manual"]} -->

| 目标 | 按键 |
| --- | --- |
| Windows 键位 | `Fn + A` |
| macOS 键位 | `Fn + S` |
| 显示剩余电量 | 蓝牙或 2.4G 模式下按 `Fn + Enter`，看键盘灯光提示 |

### 用默认旋钮调音量或静音
<!--ref:card {"id":"knob","kind":"note","priority":90,"width":"normal","source_ids":["faq","keys"]} -->

| 动作 | 效果 |
| --- | --- |
| 顺时针旋转 | 音量增加 |
| 逆时针旋转 | 音量减小 |
| 按下旋钮 | 静音，再按恢复 |

### 区分键盘背光和屏幕亮度
<!--ref:card {"id":"brightness-keys","kind":"comparison","priority":85,"width":"normal","source_ids":["keys"]} -->

| 调节对象 | 降低 / 减慢 | 提高 / 加快 |
| --- | --- | --- |
| 键盘背光 | `Fn + ↓` | `Fn + ↑` |
| 动态灯效速度 | `Fn + ←` | `Fn + →` |
| Mac 屏幕亮度 | `Fn + F1` | `Fn + F2` |

在 Mac 上先按 `Fn + S`。要用旋钮调屏幕，见下一张卡。

## VIA 改键

### 将旋钮映射为屏幕亮度键
<!--ref:card {"id":"knob-brightness","kind":"steps","priority":95,"width":"normal","source_ids":["manual","via","qmk"]} -->

1. 拨到中间，以 USB 数据线连接电脑，打开 [VIA 网页配置器](https://usevia.app/) 并授权连接。
2. 选择正在使用的键位层。若配置页提供旋钮的两个旋转方向，按下表绑定。

| 旋钮动作 | VIA 功能 | QMK 键码 |
| --- | --- | --- |
| 左转（逆时针） | Brightness Down | `KC_BRID` |
| 右转（顺时针） | Brightness Up | `KC_BRIU` |

按压可保留静音。先用有线模式确认屏幕实际变亮、变暗，再切回蓝牙或 2.4G 复测。旋钮映射和无线生效情况取决于固件及主机支持。

## 故障定位

### 搜不到蓝牙或接收器无响应
<!--ref:card {"id":"wireless-reconnect","kind":"troubleshooting","priority":95,"width":"normal","source_ids":["manual"]} -->

| 现象 | 处理与成功标志 |
| --- | --- |
| 蓝牙键慢闪，搜不到新设备 | 确认拨到 B。慢闪表示回连；长按对应的 `Fn + Q/W/E` 约 3 秒，快闪后重新搜索 |
| 2.4G 接收器插上没反应 | 拨到 G，拔下接收器，长按 `Fn + P`；P 键快闪时插回接收器，停止闪烁表示配对成功 |

### Windows 有亮度条，外接屏却没变化
<!--ref:card {"id":"external-monitor","kind":"troubleshooting","priority":90,"width":"normal","source_ids":["qmk","twinkle"]} -->

1. 在显示器菜单检查是否支持并已开启 **DDC/CI**。
2. 在 [Twinkle Tray](https://twinkletray.com/) 里移动这块屏幕的亮度滑块，看屏幕是否实际变亮、变暗。
3. 滑块有效时，为目标屏幕设置亮度增减快捷键；若 VIA 支持旋钮绑定这些组合键，再分别映射左右旋并复测。
