'use strict';

// ID ở đây trỏ trực tiếp tới món và dịch vụ trong menu-data.js.
const BRANDS = {
    salon:       { property: 'Đại Nam Thái Y Viện', title: 'Salon de Thé', featured: ['tea-five'] },
    thuongthien: { property: 'Đại Nam Thái Y Viện', title: 'Thượng Thiện', featured: ['dish-20'] },
    thaiy:       { property: 'Đại Nam Thái Y Viện', title: 'Thái Y Đường', featured: ['t-sommeil-1'] },
    rizdor:      { property: 'Ermitage du Riz d’Or', title: 'La Terrassé', featured: ['hmong-hotpot', 'grilled-pork'] },
    mocsa:       { property: 'Mã Pì Lèng Hillstay', title: 'Mộc Sa', featured: ['ms-ga-nuong', 'ms-thit-nuong'] }
};

const COPY = {
    restaurant: L('Nhà hàng','Restaurant','Restaurant','レストラン','餐厅'),
    special: L('Món đặc sắc','Signature dish','Plat signature','おすすめ料理','招牌菜'),
    tea: L('Trà Viện','Tea room','Salon de thé','茶室','茶室'),
    teaSpecial: L('Trà đặc sắc','Signature tea','Thé signature','おすすめのお茶','招牌茶'),
    treatmentSpecial: L('Liệu trình nổi bật','Featured treatment','Soin signature','おすすめの施術','推荐理疗'),
    demo: L('Bản mẫu','Demo','Démo','デモ','演示'),
    from: L('Từ','From','Dès','最低','起价'),
    therapy: L('Menu trị liệu','Therapy menu','Carte des soins','施術メニュー','理疗菜单'),
    treatments: L('Xem các liệu trình','Explore treatments','Voir les soins','施術を見る','查看疗程'),
    treatmentSearch: L('Tìm liệu trình…','Find a treatment…','Chercher un soin…','施術を検索…','搜索疗程…'),
    duration: L('Thời lượng','Duration','Durée','施術時間','时长'),
    portion: L('Khẩu phần','Portion','Portion','分量','份量'),
    heritage: L('Mộc bản về Thái Y Viện','The Thái Y Viện woodblock','La planche gravée de Thái Y Viện','太医院の木版','太医院木刻'),
    dishes: L('Khám phá món lẻ','À la carte','À la carte','単品料理','单点菜品'),
    sets: L('Xem thực đơn set','Set menus','Menus composés','セットメニュー','套餐'),
    next: L('Món tiếp theo','Next dish','Plat suivant','次の料理','下一道菜'),
    prev: L('Món trước','Previous dish','Plat précédent','前の料理','上一道菜'),
    main: L('Thực đơn các cơ sở','Venue menus','Cartes des établissements','施設別メニュー','各场所菜单')
};

// La Terrassé mượn ảnh, giữ nguyên tên, giá và khẩu phần của nhà hàng.
const TERRASSE_MOCSA_PHOTOS = {
    'steamed-sausage': 'ms-lap-xuong',
    'pork-belly': 'ms-ba-chi',
    'grilled-pork': 'ms-thit-nuong',
    'crispy-carp': 'ms-ca-song',
    'beef-steak': 'ms-bo-nuong'
};

// Toạ độ tâm từng ảnh trên tờ thực đơn Mộc Sa gốc, theo ID để lọc không làm đổi ảnh.
const MOCSA_PHOTOS = [
    ['ms-ga-nuong', 'ms-ca-song', 'ms-nom-ga'],
    ['ms-bo-nuong', 'ms-lap-xuong', 'ms-thit-nuong'],
    ['ms-ba-chi', 'ms-ga-luoc', 'ms-canh-chua']
];
