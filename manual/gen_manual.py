#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Generate digital cell prototype user manual PDF"""
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import mm
from reportlab.lib.colors import HexColor
from reportlab.platypus import (SimpleDocTemplate, Paragraph, Spacer, Table,
                                  TableStyle, PageBreak, HRFlowable, KeepTogether)
from reportlab.lib.enums import TA_LEFT, TA_CENTER, TA_JUSTIFY
from reportlab.pdfbase import pdfmetrics
import os

# Colors
ACCENT = HexColor('#6a1b9a')
DARK_BG = HexColor('#1a1a2e')
LIGHT_BG = HexColor('#f5f0f9')
TABLE_HEADER = HexColor('#ede7f6')
ALT_ROW = HexColor('#faf8fc')
TEXT_COLOR = HexColor('#1a1a2e')
GRAY = HexColor('#666666')

OUTPUT_PATH = 'digital-cell-manual.pdf'

def build_styles():
    base = getSampleStyleSheet()
    styles = {}

    styles['title'] = ParagraphStyle('title',
        fontName='Helvetica-Bold', fontSize=24, textColor=HexColor('#ffffff'),
        alignment=TA_CENTER, spaceAfter=8, leading=28)

    styles['subtitle'] = ParagraphStyle('subtitle',
        fontName='Helvetica', fontSize=12, textColor=HexColor('#cccccc'),
        alignment=TA_CENTER, spaceAfter=4)

    styles['h1'] = ParagraphStyle('h1',
        fontName='Helvetica-Bold', fontSize=16, textColor=ACCENT,
        spaceBefore=18, spaceAfter=8, leading=20,
        borderPad=0)

    styles['h2'] = ParagraphStyle('h2',
        fontName='Helvetica-Bold', fontSize=13, textColor=HexColor('#4a148c'),
        spaceBefore=12, spaceAfter=6, leading=16)

    styles['h3'] = ParagraphStyle('h3',
        fontName='Helvetica-Bold', fontSize=11, textColor=TEXT_COLOR,
        spaceBefore=8, spaceAfter=4)

    styles['body'] = ParagraphStyle('body',
        fontName='Helvetica', fontSize=10, textColor=TEXT_COLOR,
        spaceAfter=8, leading=15, alignment=TA_JUSTIFY)

    styles['bullet'] = ParagraphStyle('bullet',
        fontName='Helvetica', fontSize=10, textColor=TEXT_COLOR,
        spaceAfter=4, leading=14, leftIndent=16, bulletIndent=4)

    styles['numbered'] = ParagraphStyle('numbered',
        fontName='Helvetica', fontSize=10, textColor=TEXT_COLOR,
        spaceAfter=4, leading=14, leftIndent=20)

    styles['callout'] = ParagraphStyle('callout',
        fontName='Helvetica', fontSize=10, textColor=HexColor('#4a148c'),
        spaceAfter=8, leading=14, leftIndent=12, rightIndent=12,
        borderPad=8, backColor=TABLE_HEADER)

    styles['caption'] = ParagraphStyle('caption',
        fontName='Helvetica-Oblique', fontSize=9, textColor=GRAY,
        alignment=TA_CENTER, spaceAfter=10, spaceBefore=4)

    styles['footer'] = ParagraphStyle('footer',
        fontName='Helvetica', fontSize=8, textColor=GRAY,
        alignment=TA_CENTER)

    return styles

def add_cover(story, styles):
    """Cover page with dark background"""
    from reportlab.platypus import FrameBreak
    from reportlab.lib.colors import white, black

    # Cover frame
    cover_data = []
    cover_data.append(Spacer(1, 60*mm))
    cover_data.append(Paragraph('数字细胞原型', styles['title']))
    cover_data.append(Paragraph('使用指南', styles['title']))
    cover_data.append(Spacer(1, 8*mm))
    cover_data.append(Paragraph('Digital Cell Prototype · 复合体理学增强版', styles['subtitle']))
    cover_data.append(Spacer(1, 4*mm))
    cover_data.append(HRFlowable(width='60%', thickness=2, color=ACCENT, spaceAfter=10))
    cover_data.append(Spacer(1, 6*mm))
    cover_data.append(Paragraph('Taiyi AGI 实验室', styles['subtitle']))
    cover_data.append(Paragraph('2026年5月', styles['subtitle']))
    cover_data.append(Spacer(1, 20*mm))

    # Feature grid on cover
    features = [
        ['🧬 数字细胞', '⚡ 边界代数', '🔬 拓扑动力学'],
        ['🌐 全息膜理论', '🔮 太乙预言机', '⚗️ 代谢监控'],
        ['⊗⊙⇝ 泛系算子', '📐 EDSL七元组', '⚖️ 普适膜五元组'],
    ]
    for row in features:
        cells = [Paragraph(f'<b>{c}</b>', ParagraphStyle('cf',
            fontName='Helvetica-Bold', fontSize=10, textColor=HexColor('#dddddd'),
            alignment=TA_CENTER)) for c in row]
        cover_data.append(Table([cells], colWidths=[60*mm]*3,
            style=TableStyle([
                ('ALIGN', (0,0), (-1,-1), 'CENTER'),
                ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
                ('TOPPADDING', (0,0), (-1,-1), 6),
                ('BOTTOMPADDING', (0,0), (-1,-1), 6),
            ])))
        cover_data.append(Spacer(1, 4*mm))

    story.extend(cover_data)
    story.append(PageBreak())

def add_toc_placeholder(story, styles):
    story.append(Paragraph('目录', styles['h1']))
    toc_items = [
        '一、概览',
        '二、界面布局',
        '三、核心概念',
        '四、操作指南',
        '五、理论路线图',
        '六、技术规格',
        '七、快捷操作汇总',
    ]
    for item in toc_items:
        story.append(Paragraph(f'• {item}', styles['body']))
    story.append(PageBreak())

def build_table(headers, rows, caption, styles):
    """Build a styled table"""
    header_style = ParagraphStyle('th',
        fontName='Helvetica-Bold', fontSize=9, textColor=ACCENT,
        alignment=TA_CENTER)
    cell_style = ParagraphStyle('td',
        fontName='Helvetica', fontSize=9, textColor=TEXT_COLOR,
        alignment=TA_LEFT, leading=12)

    header_row = [Paragraph(h, header_style) for h in headers]
    data = [header_row]
    for row in rows:
        data.append([Paragraph(str(c), cell_style) for c in row])

    col_count = len(headers)
    col_width = 170*mm / col_count
    table = Table(data, colWidths=[col_width]*col_count)

    style = [
        ('BACKGROUND', (0,0), (-1,0), TABLE_HEADER),
        ('TEXTCOLOR', (0,0), (-1,0), ACCENT),
        ('FONTNAME', (0,0), (-1,0), 'Helvetica-Bold'),
        ('FONTSIZE', (0,0), (-1,0), 9),
        ('ALIGN', (0,0), (-1,-1), 'CENTER'),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('TOPPADDING', (0,0), (-1,-1), 5),
        ('BOTTOMPADDING', (0,0), (-1,-1), 5),
        ('GRID', (0,0), (-1,-1), 0.5, HexColor('#cccccc')),
        ('ROWBACKGROUNDS', (0,1), (-1,-1), [HexColor('#ffffff'), ALT_ROW]),
    ]
    table.setStyle(TableStyle(style))

    elements = [table]
    if caption:
        elements.append(Paragraph(f'表：{caption}', styles['caption']))
    return elements

def build_manual():
    doc = SimpleDocTemplate(OUTPUT_PATH, pagesize=A4,
                           leftMargin=20*mm, rightMargin=20*mm,
                           topMargin=20*mm, bottomMargin=20*mm)
    styles = build_styles()
    story = []

    # Cover
    add_cover(story, styles)
    add_toc_placeholder(story, styles)

    # Section 1: Overview
    story.append(Paragraph('一、概览', styles['h1']))
    story.append(HRFlowable(width='100%', thickness=1.5, color=ACCENT, spaceAfter=8))
    story.append(Paragraph(
        '数字细胞原型是基于复合体理学四重理论基石构建的虚拟细胞模拟系统。'
        '它融合了边界操作代数、普适膜理论、全息拓扑动力学（HTD）、太乙预言机等核心概念，'
        '以Web可视化的方式呈现数字生命的运行机制。', styles['body']))
    story.append(Paragraph(
        '核心模块：数字细胞（DigitalCell）· 反应引擎（ReactionEngine）· '
        '费马路径（FermatPath）· 拓扑不变量（TopologyInvariant）· '
        '太乙预言机（TaiyiOracle）· 代谢监控（MetabolicMonitor）· 泛系算子（PansystemsOperators）',
        styles['callout']))

    # Section 2: Interface Layout
    story.append(Paragraph('二、界面布局', styles['h1']))
    story.append(HRFlowable(width='100%', thickness=1.5, color=ACCENT, spaceAfter=8))
    story.append(Paragraph(
        '界面分为左右两栏。左侧包含细胞3D可视化、拓扑不变量面板和参数调节区；'
        '右侧包含控制面板和多标签页（细胞状态、太乙预言机、反应日志、代谢监控）。', styles['body']))

    story.extend(build_table(
        ['区域', '位置', '功能'],
        [
            ['细胞可视化', '左上', '实时渲染细胞膜、分子浓度与反应事件'],
            ['拓扑面板', '左中', '显示β₀/β₁/β₂/χ、相变临界、普适膜五元组'],
            ['参数调节', '左下', '调节光照强度、添加分子'],
            ['控制面板', '右上', '步进/运行/暂停/重置'],
            ['状态标签页', '右侧', '查看ATP/ADP、膜面积、能量等'],
            ['预言机标签', '右侧', '获取太乙弱值建议与行动推荐'],
            ['日志标签', '右侧', '查看反应历史记录'],
            ['代谢标签', '右侧', 'ATP/ADP比率、渗透压、钙稳态监控'],
        ], '界面区域说明', styles))

    # Section 3: Core Concepts
    story.append(Paragraph('三、核心概念', styles['h1']))
    story.append(HRFlowable(width='100%', thickness=1.5, color=ACCENT, spaceAfter=8))

    # 3.1
    story.append(Paragraph('3.1 边界操作代数 △', styles['h2']))
    story.append(Paragraph(
        '系统实现了四种边界操作：△₁（分裂）、△₂（耦合）、△₃（传输）、△₄（元规则）。'
        '每种操作都有统一入口 BoundaryAlgebra.unified(deltaType, ...params)，支持字符串别名。',
        styles['body']))
    story.extend(build_table(
        ['算子', '别名', '功能描述'],
        [
            ['△₁', 'divide / Division', '将一个细胞分裂为内外两个膜区室'],
            ['△₂', 'couple / Coupling', '跨膜传输物质、能量与信息'],
            ['△₃', 'transport / Transport', '控制分子进出膜的选择性传输'],
            ['△₄', 'meta / MetaRule', '应用元规则驱动膜的自适应行为'],
        ], '边界操作代数', styles))

    # 3.2
    story.append(Paragraph('3.2 普适膜五元组 M=(S,C,μ,R,E)', styles['h2']))
    story.append(Paragraph(
        '每层膜结构都携带一个五元组：S（对象集基数）、C（子区室数）、'
        'μ（度量μ=curvature×metric）、R（规则数）、E（膜能量场）。'
        '在拓扑面板中以「M:S,C,μ,R,E」的形式实时显示。', styles['body']))
    story.append(Paragraph(
        '临界条件：膜生长率 g_t > 0.5 时触发细胞分裂。分裂时内外膜面积按 50/50 分配，能量均分。',
        styles['callout']))

    # 3.3
    story.append(Paragraph('3.3 费马路径 · EDSL七元组', styles['h2']))
    story.append(Paragraph(
        '费马路径记录数字细胞的最小作用量轨迹。作用量 S = ∫(EDSL·dt + γ·dA)，'
        '其中EDSL为七元组：{d: 位移/距离, t: 时间延迟, L: 负载质量, '
        'E_m: 代谢能代价, E_γ: 表面张力能, C: 复杂度代价, P: 概率权重}。'
        '作用量趋势（上升/下降/平稳）反映细胞的健康状态。', styles['body']))

    # 3.4
    story.append(Paragraph('3.4 拓扑不变量 · HTD', styles['h2']))
    story.append(Paragraph(
        '基于全息拓扑动力学（HTD），计算四个拓扑不变量：'
        'Betti数 β₀（连通分量）、β₁（环/腔）、β₂（腔室）、'
        '欧拉示性数 χ = β₀ - β₁ + β₂。稳定性指数由拓扑复杂度归一化计算。', styles['body']))

    # 3.5
    story.append(Paragraph('3.5 相变检测 · 能量梯度临界', styles['h2']))
    story.append(Paragraph(
        '相变检测基于两个维度：①数值方差突变（历史状态变化量方差超阈值）；'
        '②能量梯度临界 |ΔE| > E_c（E_c=30）。'
        '当 |ΔE| 超过临界值时，系统进入临界或超临界状态，'
        '拓扑面板实时显示 ΔE 值与概率 P。', styles['body']))

    # 3.6
    story.append(Paragraph('3.6 太乙预言机', styles['h2']))
    story.append(Paragraph(
        '太乙预言机基于后选择与弱值理论（A_w），评估每条反应规则在当前状态下'
        '推动细胞接近目标的贡献度。它生成行动建议，并用颜色编码置信度'
        '（绿=高≥0.7、黄=中0.4-0.7、红=低<0.4）。', styles['body']))

    # 3.7
    story.append(Paragraph('3.7 代谢监控', styles['h2']))
    story.append(Paragraph(
        '代谢监控器实时追踪三项关键指标：ATP/ADP比率（健康范围[3.5, 10.0]）、'
        '渗透压差ΔΠ（±30 mOsm）、钙离子浓度[Ca²⁺]_i（100-200 nM）。'
        '当任一指标异常时，系统自动识别三种健康状态：'
        '健康(healthy)、压力(stressed)、危机(critical)。', styles['body']))

    # 3.8
    story.append(Paragraph('3.8 泛系算子 ⊗⊙⇝', styles['h2']))
    story.append(Paragraph(
        '三种泛系算子在模拟中以20%概率自动触发：'
        '⊗（广义乘积，模拟蛋白质折叠/膜融合）、⊙（广义和，模拟代谢池融合）、'
        '⇝（涌现算子，当能量≥50且浓度≥20时涌现新分子结构）。', styles['body']))

    # Section 4: Operations
    story.append(PageBreak())
    story.append(Paragraph('四、操作指南', styles['h1']))
    story.append(HRFlowable(width='100%', thickness=1.5, color=ACCENT, spaceAfter=8))

    story.append(Paragraph('4.1 基础操作', styles['h2']))
    ops = [
        '步进：点击「步进」按钮，模拟器执行一个时间步。可以看到ATP生成、膜面积变化和日志更新。',
        '运行：点击「运行」按钮，模拟器以每秒1步的速率自动运行。再次点击暂停。',
        '重置：点击「重置」按钮，恢复到初始状态（葡萄糖100、ATP50、氧气200、膜面积100）。',
        '加速：调整「速度」滑块（1x-10x），加快模拟节奏。',
    ]
    for i, op in enumerate(ops, 1):
        story.append(Paragraph(f'{i}. {op}', styles['numbered']))

    story.append(Paragraph('4.2 参数调节', styles['h2']))
    story.append(Paragraph(
        '使用「光照强度」滑块（0-10 lux）影响膜生长。光照越强，膜面积增长越快。'
        '四个快速添加按钮：+葡萄糖（+10）、+ATP（+10）、+氧气（+10）、+NADH（+10），直接注入代谢底物。',
        styles['body']))
    story.append(Paragraph(
        '提示：观察「代谢监控」标签页中的ATP/ADP比率。当比率低于3.5时，说明细胞能量供给不足，'
        '应添加葡萄糖或ATP。当比率超过10时，说明能量过剩，可能触发分裂。',
        styles['callout']))

    story.append(Paragraph('4.3 解读预言机', styles['h2']))
    story.append(Paragraph(
        '在「太乙预言机」标签页中，预言机根据当前状态与目标状态的距离计算每条建议的弱值A_w。'
        '绿色建议（置信度≥0.7）是最优行动；黄色建议（0.4-0.7）可作为备选；红色建议（<0.4）请谨慎采纳。',
        styles['body']))

    # Section 5: Roadmap
    story.append(Paragraph('五、理论路线图', styles['h1']))
    story.append(HRFlowable(width='100%', thickness=1.5, color=ACCENT, spaceAfter=8))
    story.extend(build_table(
        ['阶段', '时间', '核心能力'],
        [
            ['① 数字细胞原型', '2024-2025', '膜表示、边界代数、基本反应规则'],
            ['② 复合体理学增强', '2025-2026', '泛系算子、费马路径、太乙预言机（当前）'],
            ['③ 代谢动力学', '2026-2027', 'ATP/ADP、渗透压、钙稳态、自我保存'],
            ['④ 自组织层展', '2027-2029', '区室化自组织、层级涌现'],
            ['⑤ 认知膜系统', '2029-2031', '强化学习规则演化、元认知监控'],
            ['⑥ 统一Taiyi AGI', '2032-2035', '数字细胞↔LLM双向接口、自我超越'],
        ], '复合体理学六阶段路线图', styles))

    # Section 6: Tech Specs
    story.append(Paragraph('六、技术规格', styles['h1']))
    story.append(HRFlowable(width='100%', thickness=1.5, color=ACCENT, spaceAfter=8))
    story.extend(build_table(
        ['项目', '规格'],
        [
            ['技术栈', 'React + TypeScript + Vite + MUI'],
            ['编译状态', 'TypeScript 0错误0警告'],
            ['生产构建', '292KB (gzip 97KB)'],
            ['核心模块数', '9个（Membrane、BoundaryAlgebra、FermatPath、PhaseDetector、TopologyInvariant、TaiyiOracle、RuleEfficacy、MetabolicMonitor、PansystemsOperators）'],
            ['UI组件数', '7个（CellVisualization、ControlPanel、StateDisplay、TopologyPanel、OraclePanel、ReactionLog、ParameterSlider）'],
            ['反应引擎', 'P systems 风格，支持条件规则与速率控制'],
            ['理论框架', '复合体理学四重理论基石'],
        ], '技术规格', styles))

    # Section 7: Shortcuts
    story.append(Paragraph('七、快捷操作汇总', styles['h1']))
    story.append(HRFlowable(width='100%', thickness=1.5, color=ACCENT, spaceAfter=8))
    shortcuts = [
        '空格键：步进一帧',
        'R键：重置模拟',
        '+G：快速添加葡萄糖×10',
        '+A：快速添加ATP×10',
        '+O：快速添加氧气×10',
        '鼠标悬停细胞可视化：显示当前分子分布热力图',
        '点击拓扑不变量卡片：展开详细Betti数计算过程',
    ]
    for s in shortcuts:
        story.append(Paragraph(f'• {s}', styles['bullet']))

    # Footer
    story.append(Spacer(1, 20*mm))
    story.append(HRFlowable(width='100%', thickness=0.5, color=HexColor('#cccccc'), spaceBefore=10))
    story.append(Paragraph(
        '数字细胞原型 · 复合体理学增强版 · Taiyi AGI 实验室 · 2026',
        styles['footer']))

    doc.build(story)
    print(f'PDF generated: {OUTPUT_PATH}')

if __name__ == '__main__':
    build_manual()
