<details id="note-hybrid">
<summary><strong>H-DETR 与 MS-DETR</strong><span>一个目标能给多少个候选提供监督？</span></summary>

**DETRs With Hybrid Matching** · CVPR 2023

一对一匹配时，一个真实目标只对应一个正样本。H-DETR 在训练时增加一条一对多的辅助分支，让更多查询从同一个目标中学习。推理时只保留原来的一对一分支。

[论文原文](https://openaccess.thecvf.com/content/CVPR2023/html/Jia_DETRs_With_Hybrid_Matching_CVPR_2023_paper.html) · [作者代码](https://github.com/HDETR/H-Deformable-DETR)

**MS-DETR: Efficient DETR Training with Mixed Supervision** · CVPR 2024

MS-DETR 直接给主解码器的查询施加一对多监督。这些查询在推理时也参与预测。把两篇放在一起读，可以沿着一个具体问题比较设计差异——额外的监督信号究竟传给了哪些查询？

[论文原文](https://openaccess.thecvf.com/content/CVPR2024/html/Zhao_MS-DETR_Efficient_DETR_Training_with_Mixed_Supervision_CVPR_2024_paper.html) · [作者代码](https://github.com/Atten4Vis/MS-DETR)

</details>

<details id="note-ddq">
<summary><strong>DDQ</strong><span>如何让密集候选覆盖更多不同的目标？</span></summary>

**Dense Distinct Query for End-to-End Object Detection** · CVPR 2023

多个几乎重合的候选框可能瞄准了同一个物体。一对一匹配只能选中其中一个，其余相似的候选就会收到相反的训练信号。

DDQ 先在特征图上密集生成候选，再筛出位置有区分度的查询参与匹配。读这篇时，我关心的是相邻的两株杂草会不会在筛选时被当成同一株。要回答这个问题，需要比较筛选前后各自覆盖了多少个真实目标。

[论文原文](https://openaccess.thecvf.com/content/CVPR2023/html/Zhang_Dense_Distinct_Query_for_End-to-End_Object_Detection_CVPR_2023_paper.html) · [作者代码](https://github.com/jshilong/DDQ)

</details>

<details id="note-rfdetr">
<summary><strong>RF-DETR</strong><span>怎样在检测精度和推理延迟之间做选择？</span></summary>

**RF-DETR: Neural Architecture Search for Real-Time Detection Transformers** · ICLR 2026

给定一台设备和一个数据集，模型要在多长时间内处理完一张图？RF-DETR 用共享权重的架构搜索，比较不同网络配置的精度和延迟。

我把 RF-DETR 作为[检测实验](#experiments)的基线。比较改动前后的模型时，我也会记录输入分辨率和评估协议，避免把输入尺寸带来的差异算到方法上。

[论文原文](https://arxiv.org/abs/2511.09554) · [作者代码](https://github.com/roboflow/rf-detr)

</details>

<details id="note-dfine">
<summary><strong>D-FINE</strong><span>检测框的边界能否逐层修正？</span></summary>

**D-FINE: Redefine Regression Task in DETRs as Fine-grained Distribution Refinement** · ICLR 2025

D-FINE 把边界位置表示为概率分布，解码器逐层修正这个分布。训练时，深层更精细的定位信息还会通过自蒸馏传给浅层。

我在读这篇时把两个问题分开看。一个是候选框有没有覆盖目标，另一个是边界能否贴合目标。后者更适合结合严格的重叠阈值和逐框对照来观察。

[论文原文](https://arxiv.org/abs/2410.13842) · [作者代码](https://github.com/Peterande/D-FINE)

</details>

<details id="note-lsknet">
<summary><strong>LSKNet</strong><span>识别小目标需要看多远的上下文？</span></summary>

**Large Selective Kernel Network for Remote Sensing Object Detection** · ICCV 2023

遥感图像中的小目标只占几个像素，周围的环境也能帮助判断类别。LSKNet 用大核深度卷积提取不同范围的特征，再通过空间选择机制，让不同位置组合各自需要的上下文。

论文在遥感检测数据上验证了这套设计。换到稻田里，我会特别留意背景变化会不会干扰模型对同一类杂草的判断。

[论文原文](https://openaccess.thecvf.com/content/ICCV2023/html/Li_Large_Selective_Kernel_Network_for_Remote_Sensing_Object_Detection_ICCV_2023_paper.html) · [作者代码](https://github.com/zcablii/Large-Selective-Kernel-Network)

</details>

<details id="note-nwd">
<summary><strong>NWD</strong><span>偏移几个像素，对小框意味着什么？</span></summary>

**Detecting tiny objects in aerial images: A normalized Wasserstein distance and a new benchmark** · ISPRS Journal of Photogrammetry and Remote Sensing · 2022

很小的框只要偏移几个像素，交并比（IoU）就可能大幅下降，进而改变正负样本的分配。作者提出归一化 Wasserstein 距离和基于排序的分配策略，并重新标注 AI-TOD，发布 AI-TOD-v2。

NWD-RKA 解决的是基于锚框的检测器在训练时如何分配样本。评估仍按原有 AP 定义计算，迁移到其他匹配机制也需要单独验证。

[论文原文](https://arxiv.org/abs/2206.13996) · [作者项目页](https://chasel-tsui.github.io/AI-TOD-v2/)

</details>

<details id="note-freqfusion">
<summary><strong>FreqFusion</strong><span>特征融合时如何保留物体边缘？</span></summary>

**Frequency-Aware Feature Fusion for Dense Image Prediction** · IEEE TPAMI · 2024

普通上采样与融合可能让同一物体内部的特征不一致，也可能让边界模糊。FreqFusion 通过自适应低通滤波抑制内部干扰，用偏移重采样调整采样位置，再通过自适应高通滤波补充边界细节。

高频信息既包括轮廓也包括噪声。迁移到具体模型时，还要核对特征尺度、通道设置和额外的计算开销。

[论文原文](https://arxiv.org/abs/2408.12879) · [作者代码](https://github.com/ying-fu/FreqFusion)

</details>
