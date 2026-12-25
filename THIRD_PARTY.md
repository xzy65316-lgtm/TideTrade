# 第三方组件与素材来源

- DeepSeek Harness：插件的上游宿主及工具接口，https://github.com/deepseek-ai/deepseek-harness ，上游 MIT 许可证见 https://github.com/deepseek-ai/deepseek-harness/blob/master/LICENSE 。实际 peer 依赖及 dsh 兼容约束见 package.json。本仓库不复制该运行时，不捆绑依赖包。
- Panzoom：原个人教材版从 npm 固定版 @panzoom/panzoom 4.6.2 使用，浏览器缩放、拖动、双指缩放，https://github.com/timmywil/panzoom ，MIT 许可证见 licenses/panzoom.LICENSE.txt 。公共版去除教材照片与供应商 JS，只保留此历史归因及项目原有可选缩放调用。
- 两张游戏美术资源由原项目使用图像生成工具创建：port.png 是原创像素风港口地图，crew.png 是原创四角色头像。并非复用外部知名游戏的素材。页面按钮、布局、SVG 图由原项目程序生成。原项目音频来源未完整核实；本公共评审版已去除所有声音文件及加载。
- 公开题库为原项目自编讲解与练习，汇率、成本、订单及角色为虚构示例；教材原图、附件、私人笔记均不随仓库发行。知识参考见 README。
