/*
 * Nova_capsule 轻量多语言系统
 * 维护说明：
 * 1. 新增/修改固定文案：先在 BASE_TEXT 增加语义化 key，再在 PACKS 各语种补充翻译。
 * 2. HTML 中使用 data-i18n="key" 标记文字，placeholder/title/aria-label 分别使用
 *    data-i18n-placeholder / data-i18n-title / data-i18n-aria-label。
 * 3. JS 动态提示请调用 window.i18nText('key')，避免把文字散落在业务逻辑里。
 */
(function () {
  'use strict';

  const STORAGE_KEY = 'vlegi_lang';
  const USER_SET_KEY = 'vlegi_lang_user_set';
  const DEFAULT_LANG = 'en';

  const LANGUAGES = [
    { code: 'zh-CN', mark: '简', label: '简体中文' },
    { code: 'zh-TW', mark: '繁', label: '繁體中文' },
    { code: 'en', mark: 'EN', label: 'English' },
    { code: 'es', mark: 'ES', label: 'Español' },
    { code: 'fr', mark: 'FR', label: 'Français' },
    { code: 'de', mark: 'DE', label: 'Deutsch' },
    { code: 'ru', mark: 'RU', label: 'Русский' },
    { code: 'pt', mark: 'PT', label: 'Português' },
    { code: 'ja', mark: '日', label: '日本語' },
    { code: 'ko', mark: '한', label: '한국어' },
    { code: 'vi', mark: 'VI', label: 'Tiếng Việt' },
    { code: 'th', mark: 'TH', label: 'ไทย' },
    { code: 'ar', mark: 'AR', label: 'العربية', dir: 'rtl' },
    { code: 'id', mark: 'ID', label: 'Indonesia' },
    { code: 'tr', mark: 'TR', label: 'Türkçe' }
  ];

  const BASE_TEXT = {
    'meta.homeTitle': 'Nova_capsule — Modular Space Capsule Homes | Prefab Housing Solutions',
    'meta.newsTitle': 'News — Nova_capsule Space Capsule',
    'meta.productTitle': 'Product Details — Nova_capsule Space Capsule',
    'meta.adminLoginTitle': 'Admin Login — Nova_capsule Admin',
    'meta.adminHomeTitle': 'Admin Dashboard — Nova_capsule Admin',
    'meta.adminProductTitle': 'Product Management — Nova_capsule Admin',
    'meta.adminNewsTitle': 'News Management — Nova_capsule Admin',
    'meta.adminVisitTitle': 'Traffic Analytics — Nova_capsule Admin',

    'lang.label': 'Language',
    'nav.home': 'Home',
    'nav.about': 'About',
    'nav.products': 'Products',
    'nav.advantages': 'Advantages',
    'nav.certifications': 'Certifications',
    'nav.projects': 'Projects',
    'nav.cooperation': 'Cooperation',
    'nav.news': 'News',
    'nav.getQuote': 'Get Quote',
    'nav.backHome': 'Back to Home',

    'hero.tag1': 'PREMIUM PREFAB HOMES',
    'hero.title1': 'Modular Space Capsule<br>for Luxury Living',
    'hero.tag2': 'COASTAL RESORT',
    'hero.title2': 'Luxury Meets<br>Nature',
    'hero.desc2': '270° panoramic windows. Wake up to ocean views. Transform any coastline into a premium hospitality destination.',
    'hero.tag3': 'ALL-CLIMATE CERTIFIED',
    'hero.title3': '−40°C to +55°C<br>Any Terrain, Any Climate',
    'hero.desc3': 'From alpine peaks to desert plains — our capsules thrive where traditional construction fails. Trusted by governments and developers worldwide.',
    'hero.tag4': 'GLOBAL SHIPPING',
    'hero.title4': 'Delivered Worldwide<br>Ready to Assemble',
    'hero.desc4': 'Standard container shipping. No heavy equipment needed. 3-4 people, 2-3 days. Save 50% on logistics compared to traditional prefab.',
    'btn.exploreProducts': 'Explore Products',
    'btn.requestQuote': 'Request Quote',
    'btn.seeSpecs': 'See Specifications',
    'btn.getStarted': 'Get Started',
    'btn.howWeWork': 'How We Work',
    'btn.inquireNow': 'Inquire Now',
    'btn.viewAllModels': 'View All Models',

    'about.subtitle': 'About Nova_capsule',
    'about.title': 'Global Provider of Modular Mobile Housing Solutions',
    'about.p1': 'Ganqi Overseas International is a high-tech enterprise specializing in R&D, production, and design of mobile space capsules. We deliver fully integrated, factory-prefabricated housing solutions to clients across 30+ countries.',
    'about.p2': 'From luxury eco-resorts to government emergency housing — our patented modular system adapts to any need, any climate, any terrain.',
    'about.countries': 'Countries',
    'about.patents': 'Patents',
    'about.projects': '+ Projects',

    'products.subtitle': 'Our Products',
    'products.title': 'Prefab Home Series',
    'products.desc': 'Explore our complete range of modular space capsules — from compact glamping units to full-scale office complexes.',
    'products.all': 'All Models',
    'products.vlegi': 'Nova_capsule Standard',
    'products.modular': 'Modular Series',
    'products.office': 'Office Series',
    'products.mobile': 'MOBILE HOME Series',
    'products.area': 'Area',
    'products.empty': 'No products found.',

    'advantages.subtitle': 'Why Choose Us',
    'advantages.title': 'Engineered for Excellence',
    'advantages.rapid.title': 'Rapid Deployment',
    'advantages.rapid.desc': 'From factory to fully assembled in just 72 hours. Modular locking structure — no complex construction team required.',
    'advantages.climate.title': 'All-Climate Ready',
    'advantages.climate.desc': '15cm polyurethane insulation. Performs flawlessly from −40°C to +55°C. Built for desert, snow, and everything between.',
    'advantages.shipping.title': 'Shipping Cost Saved',
    'advantages.shipping.desc': 'Compact module design fits standard containers. Save 50%+ on logistics versus traditional prefab construction.',
    'advantages.views.title': 'Panoramic Views',
    'advantages.views.desc': '270° floor-to-ceiling windows. Aluminum alloy frame with tempered glass. Privacy and nature in perfect balance.',
    'advantages.energy.title': 'Energy Reduction',
    'advantages.energy.desc': 'Smart home integration with voice control. Optional photovoltaic + rainwater harvesting for carbon-neutral operation.',
    'advantages.carbon.title': 'Lower Carbon',
    'advantages.carbon.desc': 'Renewable materials + formaldehyde-free coatings. 60% less carbon emissions than traditional construction.',

    'cert.subtitle': 'Certifications',
    'cert.title': 'Proven Excellence',
    'cert.iso': 'ISO Certified',
    'cert.patent': 'Patent',
    'cert.quality': 'Quality Management',
    'cert.environment': 'Environmental Management',
    'cert.safety': 'Health & Safety',
    'cert.utility': 'Utility Model',
    'cert.design': 'Design Patent',
    'cert.invention': 'Invention Patent',

    'projects.subtitle': 'Our Projects',
    'projects.title': 'Featured Projects',
    'projects.desc': 'Discover how our modular space capsules transform landscapes worldwide — from coastal resorts to emergency housing.',
    'projects.details': 'Project Details',
    'projects.resort.badge': 'Resort',
    'projects.resort.cat': 'Coastal Hospitality',
    'projects.resort.title': 'Hainan Seaside Luxury Resort',
    'projects.resort.loc': 'Sanya, Hainan, China',
    'projects.resort.desc': '32-unit beachfront capsule resort deployed in 45 days. 270° ocean-view windows, solar-powered, zero-carbon operation.',
    'projects.eco.badge': 'Eco Lodge',
    'projects.eco.cat': 'Scenic Eco-Resort',
    'projects.eco.title': 'Zhangjiajie Forest Eco-Lodge',
    'projects.eco.loc': 'Zhangjiajie, Hunan, China',
    'projects.eco.desc': '18 capsule eco-lodges nestled in forest terrain. Minimal site impact, rainwater harvesting, panoramic skylight roofs.',
    'projects.camp.badge': 'Camp',
    'projects.camp.cat': 'Alpine Camp',
    'projects.camp.title': 'Yulong Snow Mountain Base Camp',
    'projects.camp.loc': 'Lijiang, Yunnan, China',
    'projects.camp.desc': '12-unit high-altitude camp operating at 3,200m. −40°C rated insulation, off-grid solar + battery system, modular expansion ready.',
    'projects.relief.badge': 'Relief',
    'projects.relief.cat': 'Emergency Relief',
    'projects.relief.title': 'Southeast Asia Post-Disaster Housing',
    'projects.relief.loc': 'Multiple Regions, Southeast Asia',
    'projects.relief.desc': '200+ rapid-deployment units delivered in 14 days. Container-shipped, 72hr assembly, all-climate certified, government-approved.',
    'projects.bandb.badge': 'B&B',
    'projects.bandb.cat': 'Scenic Guesthouse',
    'projects.bandb.title': 'Dali Erhai Lake Boutique B&B',
    'projects.bandb.loc': 'Dali, Yunnan, China',
    'projects.bandb.desc': '10-unit boutique lakeside B&B cluster. Custom interior finishes, smart home integration, 4.9/5 guest rating on major platforms.',
    'projects.office.badge': 'Office',
    'projects.office.cat': 'Commercial Office',
    'projects.office.title': 'Shenzhen Tech Park Modular Office',
    'projects.office.loc': 'Shenzhen, Guangdong, China',
    'projects.office.desc': '6-unit O2 office complex for a tech startup campus. 24-person capacity per unit, fiber-ready, deployed in under 30 days.',

    'cooperation.subtitle': 'How We Work',
    'cooperation.title': 'How to Cooperate',
    'cooperation.step1.title': 'Project Evaluation',
    'cooperation.step1.desc': 'Share your requirements — we analyze terrain, climate, and regulatory needs.',
    'cooperation.step2.title': 'Custom Planning',
    'cooperation.step2.desc': 'Select models, layouts, and finishes. We design to your exact specifications.',
    'cooperation.step3.title': 'Factory Production',
    'cooperation.step3.desc': 'ISO-certified manufacturing. Quality-controlled prefabrication at our China facility.',
    'cooperation.step4.title': 'Delivery & Installation',
    'cooperation.step4.desc': 'Global shipping + on-site assembly by our certified team. 1-hour after-sales response.',
    'stats.countries': 'Countries Exported',
    'stats.projects': 'Projects Completed',
    'stats.patents': 'Patents Owned',
    'stats.quality': 'Certified Quality',

    'contact.subtitle': 'Get In Touch',
    'contact.title': 'Request An Instant Quote',
    'contact.desc': 'Volferda specializes in the design and manufacturing of modern, high-end prefab homes. Our prefabricated tiny houses are crafted using state-of-the-art technology and premium materials to ensure lasting performance. We serve global projects with customizable layouts, consistent quality, and direct factory supply.',
    'contact.location': 'Jiangxi Province, China · Global Shipping',
    'form.name': 'Your Name *',
    'form.namePlaceholder': 'Enter your full name',
    'form.email': 'Email Address *',
    'form.emailPlaceholder': 'Enter your email',
    'form.projectType': 'Project Type *',
    'form.projectPlaceholder': 'Select project type',
    'form.type.resort': 'Hotel / Resort',
    'form.type.glamping': 'Glamping / Camping',
    'form.type.government': 'Government / Emergency Housing',
    'form.type.realestate': 'Real Estate Development',
    'form.type.other': 'Other',
    'form.message': 'Message',
    'form.messagePlaceholder': 'Tell us about your project requirements, quantity, location...',
    'form.send': 'Send Inquiry →',
    'form.sending': 'Sending…',
    'form.success': 'Thank you! We will get back to you within 24 hours.',
    'form.failed': 'Submission failed',
    'form.networkError': 'Network error. Please try again.',

    'footer.company': 'Ganqi Overseas International Import and Export Trade (Jiangxi Province) Co., Ltd. — A global provider of modular mobile housing solutions.',
    'footer.companyShort': 'Ganqi Overseas International — A global provider of modular mobile housing solutions.',
    'footer.product': 'Product',
    'footer.support': 'Support',
    'footer.contact': 'Contact',
    'footer.cooperation': 'Cooperation Process',
    'footer.specs': 'Specifications',
    'footer.afterSales': 'After Sales',
    'footer.location': 'Jiangxi, China',
    'footer.copy': '© 2026 Nova_capsule Space Capsule · Ganqi Overseas International. All rights reserved.',

    'productPage.inside': 'Inside View',
    'productPage.interiorLayout': 'Interior Layout',
    'productPage.interiorDesc': 'Experience the refined interior design — where smart layouts meet panoramic views.',
    'productPage.loadingInterior': 'Interior View Loading…',
    'productPage.modernLiving': 'Thoughtfully Designed<br>for Modern Living',
    'productPage.summary': 'Every Nova_capsule capsule interior is meticulously planned to maximize space, light, and comfort. Premium materials, intelligent zoning, and panoramic windows create an unparalleled living experience.',
    'productPage.feature1': 'Smart home integration with one-touch control',
    'productPage.feature2': 'Floor-to-ceiling panoramic windows',
    'productPage.feature3': 'Premium insulation for all-climate comfort',
    'productPage.feature4': 'Modular furniture for flexible layouts',
    'productPage.feature5': 'Wet-dry separation bathroom design',
    'productPage.description': 'Product Description',
    'productPage.specifications': 'Specifications',
    'productPage.techDetails': 'Technical Details',
    'productPage.highlights': 'Highlights',
    'productPage.keyFeatures': 'Key Features',
    'productPage.applications': 'Applications',
    'productPage.idealScenarios': 'Ideal Scenarios',
    'productPage.interested': 'Interested in This Model?',
    'productPage.ctaDesc': 'Contact our team for pricing, customization options, and delivery timelines.',
    'productPage.capacity': 'Capacity',
    'productPage.dimensions': 'Dimensions',
    'productPage.temperature': 'Temperature',
    'productPage.layout': 'Layout',
    'productPage.view3dHero': 'Click to view 3D Model',

    'newsPage.subtitle': 'News & Insights',
    'newsPage.title': 'Prefab Living Insights',
    'newsPage.desc': 'Explore Nova_capsule project stories, modular housing trends, and product insights for resorts, glamping camps, scenic destinations, and commercial spaces.',
    'newsPage.chip1': 'Space Capsule Homes',
    'newsPage.chip2': 'Global Projects',
    'newsPage.chip3': 'Factory Direct',
    'newsPage.loading': 'Loading news…',
    'newsPage.empty': 'No news yet. Check back soon for updates from Nova_capsule.',
    'newsPage.loadError': 'Unable to load news. Please try again later.',
    'newsPage.readMore': 'Read More →',
    'newsPage.noContent': 'No content available.',

    'admin.brand': 'Nova_capsule Admin',
    'admin.loginHeading': 'Nova_capsule Admin Panel',
    'admin.username': 'Username',
    'admin.password': 'Password',
    'admin.login': 'Log In',
    'admin.backSite': 'Back to Website',
    'admin.loginFailed': 'Login failed',
    'admin.dashboard': 'Dashboard',
    'admin.productMgmt': 'Product Management',
    'admin.newsMgmt': 'News Management',
    'admin.visitStats': 'Traffic Analytics',
    'admin.returnSite': 'Return Site',
    'admin.logout': 'Logout',
    'admin.messages': 'Visitor Messages',
    'admin.loading': 'Loading…',
    'admin.noMessages': 'No messages yet',
    'admin.noProducts': 'No products yet. Click Add Product in the upper right.',
    'admin.noNews': 'No news yet',
    'admin.addProduct': '+ Add Product',
    'admin.editProduct': 'Edit Product',
    'admin.addNews': '+ Add News',
    'admin.editNews': 'Edit News',
    'admin.save': 'Save',
    'admin.cancel': 'Cancel',
    'admin.upload': 'Upload',
    'admin.edit': 'Edit',
    'admin.delete': 'Delete',
    'admin.refresh': 'Refresh',
    'admin.filter': 'Filter',
    'admin.allDates': 'All Dates',
    'admin.id': 'ID',
    'admin.image': 'Image',
    'admin.cover': 'Cover',
    'admin.name': 'Name',
    'admin.email': 'Email',
    'admin.projectType': 'Project Type',
    'admin.message': 'Message',
    'admin.time': 'Time',
    'admin.series': 'Series',
    'admin.area': 'Area',
    'admin.tag': 'Tag',
    'admin.actions': 'Actions',
    'admin.title': 'Title',
    'admin.summary': 'Summary',
    'admin.country': 'Country',
    'admin.ip': 'Visitor IP',
    'admin.page': 'Page',
    'admin.browser': 'Browser',
    'admin.todayVisits': 'Today Visits',
    'admin.totalVisits': 'Total Visits',
    'admin.countriesRegions': 'Countries / Regions',
    'admin.statDays': 'Tracked Days',
    'admin.avgDaily': 'Daily Average',
    'admin.todayCountries': 'Today Countries',
    'admin.countryDistribution': 'Country / Region Distribution',
    'admin.visits': 'Visits',
    'admin.share': 'Share',
    'admin.dailyTraffic': 'Daily Traffic',
    'admin.visitorDetails': 'Visitor Details',
    'admin.productName': 'Product Name *',
    'admin.productRequired': 'Product name is required',
    'admin.newsTitleRequired': 'News title is required',
    'admin.saveFailed': 'Save failed: ',
    'admin.deleteProductConfirm': 'Please confirm again: after deletion, this product will be removed from the website product list. Continue?',
    'admin.deleteNewsConfirm': 'Please confirm again: after deletion, this news item will be removed from the website news list. Continue?',
    'admin.productDeleted': 'Product deleted',
    'admin.newsDeleted': 'News deleted',
    'admin.uploadSuccess': 'Image uploaded successfully. URL filled in.',
    'admin.coverUploadSuccess': 'Cover uploaded successfully. URL filled in.',
    'admin.uploadFailed': 'Upload failed',
    'admin.productNameLabel': 'Product Name *',
    'admin.size': 'Size',
    'admin.layout': 'Layout',
    'admin.capacity': 'Capacity',
    'admin.temperature': 'Temperature Range',
    'admin.displayImageUrl': 'Display Image URL',
    'admin.interiorImageUrl': 'Interior Image URL',
    'admin.descCN': 'Chinese Description',
    'admin.descEN': 'English Description',
    'admin.featuresCN': 'Product Features (comma separated)',
    'admin.featuresEN': 'Features EN (comma separated)',
    'admin.scenarios': 'Application Scenarios (comma separated)',
    'admin.newsTitle': 'News Title *',
    'admin.coverUrl': 'Cover Image URL',
    'admin.contentHtml': 'Article Content (HTML supported)'
  };

  const PACKS = {
    en: BASE_TEXT,
    'zh-CN': {
      'lang.label': '语言',
      'nav.home': '首页', 'nav.about': '关于我们', 'nav.products': '产品中心', 'nav.advantages': '核心优势', 'nav.certifications': '资质认证', 'nav.projects': '项目案例', 'nav.cooperation': '合作流程', 'nav.news': '新闻资讯', 'nav.getQuote': '获取报价', 'nav.backHome': '返回首页',
      'hero.tag1': '高端预制旅居舱', 'hero.title1': '模块化太空旅居舱<br>定义高端旅居生活', 'hero.tag2': '滨海度假场景', 'hero.title2': '奢华居住<br>融入自然', 'hero.desc2': '270°全景观景窗，让海岸线快速升级为高端度假住宿目的地。', 'hero.tag3': '全气候认证', 'hero.title3': '−40°C 至 +55°C<br>适配多地形多气候', 'hero.desc3': '从高山到沙漠，我们的太空舱可在传统建筑难以落地的区域稳定运行。', 'hero.tag4': '全球交付', 'hero.title4': '全球运输<br>到场即可组装', 'hero.desc4': '标准集装箱运输，无需重型设备，3-4人2-3天可完成安装，显著降低物流成本。',
      'btn.exploreProducts': '查看产品', 'btn.requestQuote': '获取报价', 'btn.seeSpecs': '查看参数', 'btn.getStarted': '开始咨询', 'btn.howWeWork': '合作流程', 'btn.inquireNow': '立即询盘', 'btn.viewAllModels': '查看全部型号',
      'about.subtitle': '关于 Nova_capsule', 'about.title': '全球模块化移动旅居解决方案供应商', 'about.p1': '赣企海外国际专注移动太空舱研发、生产与设计，为30多个国家客户交付高度集成的工厂预制旅居解决方案。', 'about.p2': '从高端生态度假村到政府应急住房，我们的专利模块化系统可适配不同需求、气候与地形。', 'about.countries': '出口国家', 'about.patents': '专利', 'about.projects': '+ 项目',
      'products.subtitle': '产品中心', 'products.title': '预制旅居舱系列', 'products.desc': '覆盖轻奢营地舱、模块化旅居舱、办公舱与移动商业空间等完整产品线。', 'products.all': '全部型号', 'products.vlegi': 'Nova_capsule 标准系列', 'products.modular': '模块化系列', 'products.office': '办公系列', 'products.mobile': 'MOBILE HOME 系列', 'products.area': '面积', 'products.empty': '暂无产品。',
      'advantages.subtitle': '为什么选择我们', 'advantages.title': '为高品质项目而生', 'advantages.rapid.title': '快速部署', 'advantages.rapid.desc': '工厂预制，到场72小时内可完成组装，模块化锁定结构降低施工复杂度。', 'advantages.climate.title': '全气候适配', 'advantages.climate.desc': '15cm聚氨酯保温层，适配−40°C至+55°C，适用于沙漠、雪地等多种环境。', 'advantages.shipping.title': '节省运输成本', 'advantages.shipping.desc': '紧凑模块设计适配标准集装箱，相比传统预制建筑可节省50%+物流成本。', 'advantages.views.title': '全景视野', 'advantages.views.desc': '270°落地观景窗，铝合金框架搭配钢化玻璃，兼顾隐私与自然景观。', 'advantages.energy.title': '节能系统', 'advantages.energy.desc': '智能家居语音控制，可选光伏与雨水回收系统，支持低碳运营。', 'advantages.carbon.title': '低碳建造', 'advantages.carbon.desc': '可再生材料与无醛涂层，相比传统建筑减少约60%碳排放。',
      'cert.subtitle': '资质认证', 'cert.title': '品质实力认证', 'cert.iso': 'ISO 认证', 'cert.patent': '专利', 'cert.quality': '质量管理', 'cert.environment': '环境管理', 'cert.safety': '健康与安全', 'cert.utility': '实用新型', 'cert.design': '外观设计专利', 'cert.invention': '发明专利',
      'projects.subtitle': '项目案例', 'projects.title': '精选项目', 'projects.desc': '了解我们的模块化太空舱如何应用于海滨度假、生态营地、应急住房与商业办公等全球场景。', 'projects.details': '项目详情',
      'cooperation.subtitle': '合作方式', 'cooperation.title': '如何合作', 'cooperation.step1.title': '项目评估', 'cooperation.step1.desc': '沟通项目需求，我们分析地形、气候与当地规范。', 'cooperation.step2.title': '定制规划', 'cooperation.step2.desc': '选择型号、布局与饰面，按项目要求完成方案设计。', 'cooperation.step3.title': '工厂生产', 'cooperation.step3.desc': '中国工厂 ISO 体系制造，全流程质量控制。', 'cooperation.step4.title': '交付安装', 'cooperation.step4.desc': '全球运输与现场装配，专业团队提供快速售后响应。',
      'stats.countries': '出口国家', 'stats.projects': '完成项目', 'stats.patents': '拥有专利', 'stats.quality': '认证品质',
      'contact.subtitle': '联系我们', 'contact.title': '获取即时报价', 'contact.desc': '我们专注高端现代预制房屋设计与制造，采用先进工艺和优质材料，为全球项目提供可定制布局、稳定品质与工厂直供服务。', 'contact.location': '中国江西 · 全球发货',
      'form.name': '您的姓名 *', 'form.namePlaceholder': '请输入您的姓名', 'form.email': '邮箱地址 *', 'form.emailPlaceholder': '请输入邮箱', 'form.projectType': '项目类型 *', 'form.projectPlaceholder': '请选择项目类型', 'form.type.resort': '酒店 / 度假村', 'form.type.glamping': '露营 / 营地', 'form.type.government': '政府 / 应急住房', 'form.type.realestate': '地产开发', 'form.type.other': '其他', 'form.message': '留言', 'form.messagePlaceholder': '请说明项目需求、数量、地点等信息...', 'form.send': '发送询盘 →', 'form.sending': '发送中…', 'form.success': '感谢咨询！我们将在24小时内回复您。', 'form.failed': '提交失败', 'form.networkError': '网络异常，请稍后重试。',
      'footer.company': '赣企海外国际进出口贸易（江西省）有限公司 — 全球模块化移动旅居解决方案供应商。', 'footer.companyShort': '赣企海外国际 — 全球模块化移动旅居解决方案供应商。', 'footer.product': '产品', 'footer.support': '支持', 'footer.contact': '联系', 'footer.cooperation': '合作流程', 'footer.specs': '规格参数', 'footer.afterSales': '售后服务', 'footer.location': '中国江西', 'footer.copy': '© 2026 Nova_capsule Space Capsule · 赣企海外国际。保留所有权利。',
      'productPage.inside': '内部空间', 'productPage.interiorLayout': '室内布局', 'productPage.interiorDesc': '体验精致室内设计，让智能布局与全景视野融合。', 'productPage.loadingInterior': '内部图片加载中…', 'productPage.modernLiving': '为现代旅居<br>精心设计', 'productPage.summary': '每一款 Nova_capsule 太空舱都通过精细规划提升空间、采光与舒适度，优质材料、智能分区和全景窗共同营造高端居住体验。', 'productPage.description': '产品介绍', 'productPage.specifications': '规格参数', 'productPage.techDetails': '技术详情', 'productPage.highlights': '产品亮点', 'productPage.keyFeatures': '核心特点', 'productPage.applications': '应用场景', 'productPage.idealScenarios': '理想场景', 'productPage.interested': '对该型号感兴趣？', 'productPage.ctaDesc': '联系我们获取价格、定制方案与交付周期。', 'productPage.view3dHero': '点击查看3D效果',
      'newsPage.subtitle': '新闻资讯', 'newsPage.title': '预制旅居行业洞察', 'newsPage.desc': '了解 Nova_capsule 项目案例、模块化建筑趋势，以及度假村、营地、景区和商业空间产品资讯。', 'newsPage.chip1': '太空旅居舱', 'newsPage.chip2': '全球项目', 'newsPage.chip3': '工厂直供', 'newsPage.loading': '新闻加载中…', 'newsPage.empty': '暂无新闻，请稍后查看 Nova_capsule 最新动态。', 'newsPage.loadError': '新闻加载失败，请稍后重试。', 'newsPage.readMore': '阅读全文 →', 'newsPage.noContent': '暂无正文内容。',
      'admin.loginHeading': 'Nova_capsule 后台管理', 'admin.username': '用户名', 'admin.password': '密码', 'admin.login': '登 录', 'admin.backSite': '返回官网首页', 'admin.loginFailed': '登录失败', 'admin.dashboard': '控制台', 'admin.productMgmt': '产品管理', 'admin.newsMgmt': '新闻管理', 'admin.visitStats': '流量统计', 'admin.returnSite': '返回官网', 'admin.logout': '退出', 'admin.messages': '访客留言', 'admin.loading': '加载中…', 'admin.noMessages': '暂无留言', 'admin.noProducts': '暂无产品，点击右上角新增', 'admin.noNews': '暂无新闻', 'admin.addProduct': '+ 新增产品', 'admin.editProduct': '编辑产品', 'admin.addNews': '+ 新增新闻', 'admin.editNews': '编辑新闻', 'admin.save': '保存', 'admin.cancel': '取消', 'admin.upload': '上传', 'admin.edit': '编辑', 'admin.delete': '删除', 'admin.refresh': '刷新', 'admin.filter': '筛选', 'admin.allDates': '全部日期', 'admin.id': 'ID', 'admin.image': '图片', 'admin.cover': '封面', 'admin.name': '姓名', 'admin.email': '邮箱', 'admin.projectType': '项目类型', 'admin.message': '留言', 'admin.time': '时间', 'admin.series': '系列', 'admin.area': '面积', 'admin.tag': '标签', 'admin.actions': '操作', 'admin.title': '标题', 'admin.summary': '摘要', 'admin.country': '国家', 'admin.ip': '访客IP', 'admin.page': '访问页面', 'admin.browser': '浏览器', 'admin.todayVisits': '今日访问', 'admin.totalVisits': '累计访问', 'admin.countriesRegions': '国家/地区', 'admin.statDays': '统计天数', 'admin.avgDaily': '日均访问', 'admin.todayCountries': '今日国家数', 'admin.countryDistribution': '国家 / 地区分布', 'admin.visits': '访问次数', 'admin.share': '占比', 'admin.dailyTraffic': '每日流量', 'admin.visitorDetails': '访客明细', 'admin.productName': '产品名称 *', 'admin.productRequired': '产品名称不能为空', 'admin.newsTitleRequired': '新闻标题不能为空', 'admin.saveFailed': '保存失败: ', 'admin.deleteProductConfirm': '请再次确认：删除后该产品将从官网产品列表移除，是否继续？', 'admin.deleteNewsConfirm': '请再次确认：删除后该新闻将从官网新闻列表移除，是否继续？', 'admin.productDeleted': '产品已删除', 'admin.newsDeleted': '新闻已删除', 'admin.uploadSuccess': '图片上传成功，已写入URL', 'admin.coverUploadSuccess': '封面上传成功，已写入URL', 'admin.uploadFailed': '上传失败'
    }
  };

  Object.assign(PACKS['zh-CN'], {
    'meta.homeTitle': 'Nova_capsule — 模块化太空旅居舱 | 预制住房解决方案',
    'meta.newsTitle': '新闻资讯 — Nova_capsule 太空舱',
    'meta.productTitle': '产品详情 — Nova_capsule 太空舱',
    'meta.adminLoginTitle': '后台登录 — Nova_capsule Admin',
    'meta.adminHomeTitle': '后台首页 — Nova_capsule Admin',
    'meta.adminProductTitle': '产品管理 — Nova_capsule Admin',
    'meta.adminNewsTitle': '新闻管理 — Nova_capsule Admin',
    'meta.adminVisitTitle': '流量统计 — Nova_capsule Admin',
    'productPage.capacity': '容纳人数',
    'productPage.dimensions': '尺寸',
    'productPage.temperature': '温度范围',
    'productPage.layout': '户型/布局',
    'admin.productNameLabel': '产品名称 *',
    'admin.size': '尺寸',
    'admin.layout': '户型/布局',
    'admin.capacity': '容纳人数',
    'admin.temperature': '温度范围',
    'admin.displayImageUrl': '展示图片URL',
    'admin.interiorImageUrl': '内部图片URL',
    'admin.descCN': '中文描述',
    'admin.descEN': '英文描述',
    'admin.featuresCN': '产品特点（半角逗号分隔）',
    'admin.featuresEN': 'Features EN（半角逗号分隔）',
    'admin.scenarios': '应用场景（半角逗号分隔）',
    'admin.newsTitle': '新闻标题 *',
    'admin.coverUrl': '封面图片URL',
    'admin.contentHtml': '正文内容（支持HTML）'
  });

  const QUICK_PACKS = {
    'zh-TW': { label: '語言', home: '首頁', about: '關於我們', products: '產品中心', advantages: '核心優勢', certifications: '資質認證', projects: '項目案例', cooperation: '合作流程', news: '新聞資訊', quote: '獲取報價', back: '返回首頁', title: '模組化太空旅居艙<br>定義高端旅居生活', contact: '聯絡我們', send: '發送詢盤 →', admin: '後台管理', login: '登入', logout: '退出' },
    es: { label: 'Idioma', home: 'Inicio', about: 'Nosotros', products: 'Productos', advantages: 'Ventajas', certifications: 'Certificaciones', projects: 'Proyectos', cooperation: 'Cooperación', news: 'Noticias', quote: 'Cotizar', back: 'Volver al inicio', title: 'Cápsulas espaciales modulares<br>para vida premium', contact: 'Contacto', send: 'Enviar consulta →', admin: 'Panel Admin', login: 'Iniciar sesión', logout: 'Salir' },
    fr: { label: 'Langue', home: 'Accueil', about: 'À propos', products: 'Produits', advantages: 'Avantages', certifications: 'Certifications', projects: 'Projets', cooperation: 'Coopération', news: 'Actualités', quote: 'Demander un devis', back: 'Retour accueil', title: 'Capsules spatiales modulaires<br>pour un habitat haut de gamme', contact: 'Contact', send: 'Envoyer la demande →', admin: 'Administration', login: 'Connexion', logout: 'Déconnexion' },
    de: { label: 'Sprache', home: 'Start', about: 'Über uns', products: 'Produkte', advantages: 'Vorteile', certifications: 'Zertifikate', projects: 'Projekte', cooperation: 'Ablauf', news: 'News', quote: 'Angebot', back: 'Zur Startseite', title: 'Modulare Space-Capsule-Häuser<br>für hochwertiges Wohnen', contact: 'Kontakt', send: 'Anfrage senden →', admin: 'Adminbereich', login: 'Anmelden', logout: 'Abmelden' },
    ru: { label: 'Язык', home: 'Главная', about: 'О нас', products: 'Продукты', advantages: 'Преимущества', certifications: 'Сертификаты', projects: 'Проекты', cooperation: 'Сотрудничество', news: 'Новости', quote: 'Запросить цену', back: 'На главную', title: 'Модульные космические капсулы<br>для премиального проживания', contact: 'Контакты', send: 'Отправить запрос →', admin: 'Админ-панель', login: 'Войти', logout: 'Выйти' },
    pt: { label: 'Idioma', home: 'Início', about: 'Sobre', products: 'Produtos', advantages: 'Vantagens', certifications: 'Certificações', projects: 'Projetos', cooperation: 'Cooperação', news: 'Notícias', quote: 'Solicitar cotação', back: 'Voltar ao início', title: 'Cápsulas espaciais modulares<br>para moradia premium', contact: 'Contato', send: 'Enviar consulta →', admin: 'Administração', login: 'Entrar', logout: 'Sair' },
    ja: { label: '言語', home: 'ホーム', about: '会社情報', products: '製品', advantages: '強み', certifications: '認証', projects: '導入事例', cooperation: '協業フロー', news: 'ニュース', quote: '見積依頼', back: 'ホームへ戻る', title: 'モジュール式スペースカプセル<br>上質な滞在空間へ', contact: 'お問い合わせ', send: '問い合わせを送信 →', admin: '管理画面', login: 'ログイン', logout: 'ログアウト' },
    ko: { label: '언어', home: '홈', about: '회사 소개', products: '제품', advantages: '장점', certifications: '인증', projects: '프로젝트', cooperation: '협력 절차', news: '뉴스', quote: '견적 요청', back: '홈으로', title: '모듈형 스페이스 캡슐<br>프리미엄 라이프스타일', contact: '문의하기', send: '문의 보내기 →', admin: '관리자', login: '로그인', logout: '로그아웃' },
    vi: { label: 'Ngôn ngữ', home: 'Trang chủ', about: 'Giới thiệu', products: 'Sản phẩm', advantages: 'Ưu điểm', certifications: 'Chứng nhận', projects: 'Dự án', cooperation: 'Hợp tác', news: 'Tin tức', quote: 'Nhận báo giá', back: 'Về trang chủ', title: 'Nhà capsule mô-đun<br>cho lưu trú cao cấp', contact: 'Liên hệ', send: 'Gửi yêu cầu →', admin: 'Quản trị', login: 'Đăng nhập', logout: 'Đăng xuất' },
    th: { label: 'ภาษา', home: 'หน้าแรก', about: 'เกี่ยวกับเรา', products: 'สินค้า', advantages: 'จุดเด่น', certifications: 'การรับรอง', projects: 'โครงการ', cooperation: 'ความร่วมมือ', news: 'ข่าวสาร', quote: 'ขอใบเสนอราคา', back: 'กลับหน้าแรก', title: 'แคปซูลอวกาศแบบโมดูลาร์<br>สำหรับที่พักระดับพรีเมียม', contact: 'ติดต่อเรา', send: 'ส่งคำถาม →', admin: 'ผู้ดูแลระบบ', login: 'เข้าสู่ระบบ', logout: 'ออกจากระบบ' },
    ar: { label: 'اللغة', home: 'الرئيسية', about: 'من نحن', products: 'المنتجات', advantages: 'المزايا', certifications: 'الشهادات', projects: 'المشاريع', cooperation: 'التعاون', news: 'الأخبار', quote: 'طلب عرض سعر', back: 'العودة للرئيسية', title: 'كبسولات سكنية معيارية<br>لإقامة فاخرة', contact: 'تواصل معنا', send: 'إرسال الاستفسار →', admin: 'لوحة الإدارة', login: 'تسجيل الدخول', logout: 'تسجيل الخروج' },
    id: { label: 'Bahasa', home: 'Beranda', about: 'Tentang', products: 'Produk', advantages: 'Keunggulan', certifications: 'Sertifikasi', projects: 'Proyek', cooperation: 'Kerja Sama', news: 'Berita', quote: 'Minta Penawaran', back: 'Kembali ke Beranda', title: 'Kapsul ruang modular<br>untuk hunian premium', contact: 'Kontak', send: 'Kirim pertanyaan →', admin: 'Admin', login: 'Masuk', logout: 'Keluar' },
    tr: { label: 'Dil', home: 'Ana Sayfa', about: 'Hakkımızda', products: 'Ürünler', advantages: 'Avantajlar', certifications: 'Sertifikalar', projects: 'Projeler', cooperation: 'İş Birliği', news: 'Haberler', quote: 'Teklif Al', back: 'Ana Sayfaya Dön', title: 'Modüler uzay kapsülü evler<br>premium yaşam için', contact: 'İletişim', send: 'Talep gönder →', admin: 'Yönetim', login: 'Giriş', logout: 'Çıkış' }
  };

  Object.keys(QUICK_PACKS).forEach((code) => {
    const q = QUICK_PACKS[code];
    PACKS[code] = {
      ...BASE_TEXT,
      'lang.label': q.label,
      'nav.home': q.home, 'nav.about': q.about, 'nav.products': q.products, 'nav.advantages': q.advantages,
      'nav.certifications': q.certifications, 'nav.projects': q.projects, 'nav.cooperation': q.cooperation,
      'nav.news': q.news, 'nav.getQuote': q.quote, 'nav.backHome': q.back,
      'hero.title1': q.title,
      'btn.requestQuote': q.quote, 'btn.exploreProducts': q.products, 'btn.viewAllModels': q.products,
      'about.subtitle': q.about, 'products.subtitle': q.products, 'products.title': q.products,
      'advantages.subtitle': q.advantages, 'cert.subtitle': q.certifications, 'projects.subtitle': q.projects,
      'cooperation.subtitle': q.cooperation, 'newsPage.subtitle': q.news, 'newsPage.title': q.news,
      'footer.product': q.products, 'footer.support': q.cooperation, 'footer.contact': q.contact,
      'contact.subtitle': q.contact, 'contact.title': q.quote,
      'form.send': q.send, 'admin.loginHeading': `Nova_capsule ${q.admin}`, 'admin.login': q.login,
      'admin.logout': q.logout, 'admin.dashboard': q.admin, 'admin.returnSite': q.back,
      'admin.productMgmt': q.products, 'admin.newsMgmt': q.news, 'admin.visitStats': q.admin,
      'admin.addProduct': `+ ${q.products}`, 'admin.addNews': `+ ${q.news}`,
      'admin.edit': BASE_TEXT['admin.edit'], 'admin.delete': BASE_TEXT['admin.delete']
    };
  });

  // 3D海报提示多语言补充：复用现有语言包，不重写语言切换逻辑。
  const VIEW_3D_TEXT = {
    'zh-TW': '點擊查看3D效果',
    es: 'Haz clic para ver el modelo 3D',
    fr: 'Cliquez pour voir le modèle 3D',
    de: 'Klicken, um das 3D-Modell anzusehen',
    ru: 'Нажмите, чтобы посмотреть 3D-модель',
    pt: 'Clique para ver o modelo 3D',
    ja: 'クリックして3Dモデルを見る',
    ko: '3D 모델 보기 클릭',
    vi: 'Nhấp để xem mô hình 3D',
    th: 'คลิกเพื่อดูโมเดล 3D',
    ar: 'انقر لعرض النموذج ثلاثي الأبعاد',
    id: 'Klik untuk melihat model 3D',
    tr: '3D modeli görüntülemek için tıklayın'
  };
  Object.keys(VIEW_3D_TEXT).forEach((code) => {
    PACKS[code]['productPage.view3dHero'] = VIEW_3D_TEXT[code];
  });

  function getStoredLanguage() {
    const saved = localStorage.getItem(STORAGE_KEY);
    return PACKS[saved] ? saved : DEFAULT_LANG;
  }

  function ensureDefaultLanguage() {
    const saved = localStorage.getItem(STORAGE_KEY);
    const userSet = localStorage.getItem(USER_SET_KEY);
    if (!userSet || !saved || !PACKS[saved]) {
      localStorage.setItem(STORAGE_KEY, DEFAULT_LANG);
    }
  }

  function t(key, lang) {
    const code = lang || getStoredLanguage();
    const pack = PACKS[code] || PACKS[DEFAULT_LANG];
    return pack[key] || BASE_TEXT[key] || key;
  }

  function applyTranslations() {
    const code = getStoredLanguage();
    const meta = LANGUAGES.find((item) => item.code === code) || LANGUAGES[2];
    document.documentElement.lang = code;
    document.documentElement.dir = meta.dir || 'ltr';

    const pageTitleKey = document.body && document.body.dataset.i18nTitle;
    if (pageTitleKey) document.title = t(pageTitleKey, code);

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const value = t(el.dataset.i18n, code);
      if (el.dataset.i18nHtml === 'true') {
        if (el.innerHTML !== value) el.innerHTML = value;
      } else if (el.textContent !== value) {
        el.textContent = value;
      }
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      el.setAttribute('placeholder', t(el.dataset.i18nPlaceholder, code));
    });
    document.querySelectorAll('[data-i18n-title]').forEach((el) => {
      el.setAttribute('title', t(el.dataset.i18nTitle, code));
    });
    document.querySelectorAll('[data-i18n-aria-label]').forEach((el) => {
      el.setAttribute('aria-label', t(el.dataset.i18nAriaLabel, code));
    });
    document.querySelectorAll('[data-i18n-value]').forEach((el) => {
      el.setAttribute('value', t(el.dataset.i18nValue, code));
    });
    document.querySelectorAll('[data-i18n-label]').forEach((el) => {
      el.setAttribute('data-label', t(el.dataset.i18nLabel, code));
    });

    const select = document.querySelector('[data-lang-select]');
    if (select) select.value = code;
    window.dispatchEvent(new CustomEvent('vlegi:lang-applied', { detail: { lang: code } }));
  }

  function setLanguage(code) {
    if (!PACKS[code]) return;
    localStorage.setItem(STORAGE_KEY, code);
    localStorage.setItem(USER_SET_KEY, '1');
    applyTranslations();
    window.dispatchEvent(new CustomEvent('vlegi:lang-change', { detail: { lang: code } }));
  }

  function injectSwitcher() {
    if (document.querySelector('[data-lang-switcher]')) return;

    const wrapper = document.createElement('div');
    wrapper.className = 'lang-switcher';
    wrapper.setAttribute('data-lang-switcher', '');
    wrapper.innerHTML = `
      <label class="lang-label" data-i18n="lang.label" for="vlegiLangSelect">Language</label>
      <select id="vlegiLangSelect" data-lang-select data-i18n-aria-label="lang.label">
        ${LANGUAGES.map((item) => `<option value="${item.code}">${item.mark} · ${item.label}</option>`).join('')}
      </select>
    `;

    const navLinks = document.querySelector('.nav-links');
    const adminNav = document.querySelector('.navbar-nav');
    const simpleNav = document.querySelector('.nav');

    if (navLinks) {
      const li = document.createElement('li');
      li.className = 'nav-item nav-lang-item';
      li.appendChild(wrapper);
      const cta = navLinks.querySelector('.nav-cta');
      navLinks.insertBefore(li, cta ? cta.closest('li') : null);
    } else if (adminNav) {
      const li = document.createElement('li');
      li.className = 'nav-item nav-lang-item';
      li.appendChild(wrapper);
      adminNav.appendChild(li);
    } else if (simpleNav) {
      simpleNav.appendChild(wrapper);
    } else {
      wrapper.classList.add('lang-switcher-fixed');
      document.body.appendChild(wrapper);
    }

    const select = wrapper.querySelector('[data-lang-select]');
    select.value = getStoredLanguage();
    select.addEventListener('change', (event) => setLanguage(event.target.value));
  }

  function injectStyles() {
    if (document.getElementById('vlegiLangStyles')) return;
    const style = document.createElement('style');
    style.id = 'vlegiLangStyles';
    style.textContent = `
      .lang-switcher{display:flex;align-items:center;gap:8px;font-family:Inter,Arial,sans-serif}
      .lang-label{font-size:13px;font-weight:500;letter-spacing:1px;text-transform:uppercase;color:rgba(255,255,255,.6);white-space:nowrap}
      .lang-switcher select{height:34px;min-width:116px;border:1px solid rgba(124,199,255,.28);border-radius:4px;background:rgba(5,10,18,.72);color:#eaf6ff;padding:0 8px;font-size:12px;outline:none}
      .lang-switcher select:focus{border-color:rgba(124,199,255,.72);box-shadow:0 0 0 2px rgba(124,199,255,.12)}
      .navbar-admin .lang-switcher{margin-left:10px}.navbar-admin .lang-label{display:none}.navbar-admin .lang-switcher select{height:32px;background:#151b24}
      .lang-switcher-fixed{position:fixed;right:18px;top:18px;z-index:3000;background:rgba(5,10,18,.8);padding:8px;border:1px solid rgba(124,199,255,.18);border-radius:6px}
      @media(max-width:1024px){.nav-links.open .nav-lang-item{display:flex}.nav-links.open .lang-switcher{flex-direction:column}.lang-label{display:none}.lang-switcher select{min-width:150px;height:40px}}
      html[dir="rtl"] body{text-align:right} html[dir="rtl"] .lang-switcher-fixed{left:18px;right:auto}
    `;
    document.head.appendChild(style);
  }

  function observeDynamicI18n() {
    let timer = 0;
    const observer = new MutationObserver((mutations) => {
      if (!mutations.some((m) => m.addedNodes && m.addedNodes.length)) return;
      clearTimeout(timer);
      timer = setTimeout(applyTranslations, 20);
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }

  window.i18nText = t;
  window.setVlegiLanguage = setLanguage;
  window.VLEGI_I18N = { languages: LANGUAGES, packs: PACKS, t, apply: applyTranslations, setLanguage };

  document.addEventListener('DOMContentLoaded', () => {
    ensureDefaultLanguage();
    injectStyles();
    injectSwitcher();
    applyTranslations();
    observeDynamicI18n();
  });
})();
