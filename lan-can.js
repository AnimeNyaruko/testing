(function () {
  "use strict";

  const directory = window.VillageAreas;
  const normalize = window.VillageTags.normalize;

  // Tên phường/xã theo Nghị quyết 1685/NQ-UBTVQH15. Nhóm tìm gần dùng các khu vực quen thuộc.
  // https://xaydungchinhsach.chinhphu.vn/toan-van-nghi-quyet-so-1685-nq-ubtvqh15-sap-xep-cac-dvhc-cap-xa-cua-thanh-pho-ho-chi-minh-nam-2025-119250616211341304.htm
  const groups = {
    "Quận 1": ["Sài Gòn", "Tân Định", "Bến Thành", "Cầu Ông Lãnh"],
    "Quận 2": ["An Khánh", "Bình Trưng", "Cát Lái"],
    "Quận 3": ["Bàn Cờ", "Xuân Hòa", "Nhiêu Lộc"],
    "Quận 4": ["Xóm Chiếu", "Khánh Hội", "Vĩnh Hội"],
    "Quận 5": ["Chợ Quán", "An Đông", "Chợ Lớn"],
    "Quận 6": ["Bình Tây", "Bình Tiên", "Bình Phú", "Phú Lâm"],
    "Quận 7": ["Tân Thuận", "Phú Thuận", "Tân Mỹ", "Tân Hưng"],
    "Quận 8": ["Chánh Hưng", "Phú Định", "Bình Đông"],
    "Quận 9": ["Tăng Nhơn Phú", "Long Bình", "Long Phước", "Long Trường", "Phước Long"],
    "Quận 10": ["Diên Hồng", "Vườn Lài", "Hòa Hưng"],
    "Quận 11": ["Minh Phụng", "Bình Thới", "Hòa Bình", "Phú Thọ"],
    "Quận 12": ["Đông Hưng Thuận", "Trung Mỹ Tây", "Tân Thới Hiệp", "Thới An", "An Phú Đông"],
    "Bình Tân": ["An Lạc", "Bình Tân", "Tân Tạo", "Bình Trị Đông", "Bình Hưng Hòa"],
    "Bình Thạnh": ["Gia Định", "Bình Thạnh", "Bình Lợi Trung", "Thạnh Mỹ Tây", "Bình Quới"],
    "Gò Vấp": ["Hạnh Thông", "An Nhơn", "Gò Vấp", "An Hội Đông", "Thông Tây Hội", "An Hội Tây"],
    "Phú Nhuận": ["Đức Nhuận", "Cầu Kiệu", "Phú Nhuận"],
    "Tân Bình": ["Tân Sơn Hòa", "Tân Sơn Nhất", "Tân Hòa", "Bảy Hiền", "Tân Bình", "Tân Sơn"],
    "Tân Phú": ["Tây Thạnh", "Tân Sơn Nhì", "Phú Thọ Hòa", "Tân Phú", "Phú Thạnh"],
    "Thủ Đức": ["Hiệp Bình", "Thủ Đức", "Tam Bình", "Linh Xuân"],
    "Bình Chánh": ["Vĩnh Lộc", "Tân Vĩnh Lộc", "Bình Lợi", "Tân Nhựt", "Bình Chánh", "Hưng Long", "Bình Hưng"],
    "Cần Giờ": ["Bình Khánh", "An Thới Đông", "Cần Giờ", "Thạnh An"],
    "Củ Chi": ["Củ Chi", "Tân An Hội", "Thái Mỹ", "An Nhơn Tây", "Nhuận Đức", "Phú Hòa Đông", "Bình Mỹ"],
    "Hóc Môn": ["Đông Thạnh", "Hóc Môn", "Xuân Thới Sơn", "Bà Điểm"],
    "Nhà Bè": ["Nhà Bè", "Hiệp Phước"],
    "Dĩ An": ["Đông Hòa", "Dĩ An", "Tân Đông Hiệp"],
    "Thuận An": ["An Phú", "Bình Hòa", "Lái Thiêu", "Thuận An", "Thuận Giao"],
    "Thủ Dầu Một": ["Thủ Dầu Một", "Phú Lợi", "Chánh Hiệp", "Bình Dương", "Phú An"],
    "Bến Cát": ["Hòa Lợi", "Tây Nam", "Long Nguyên", "Bến Cát", "Chánh Phú Hòa", "Thới Hòa"],
    "Tân Uyên": ["Bình Cơ", "Vĩnh Tân", "Tân Uyên", "Tân Hiệp", "Tân Khánh"],
    "Bắc Tân Uyên": ["Thường Tân", "Bắc Tân Uyên"],
    "Phú Giáo": ["Phú Giáo", "Phước Hòa", "Phước Thành", "An Long"],
    "Bàu Bàng": ["Trừ Văn Thố", "Bàu Bàng"],
    "Dầu Tiếng": ["Long Hòa", "Thanh An", "Dầu Tiếng", "Minh Thạnh"],
    "Vũng Tàu": ["Vũng Tàu", "Tam Thắng", "Rạch Dừa", "Phước Thắng", "Long Sơn"],
    "Bà Rịa": ["Long Hương", "Bà Rịa", "Tam Long"],
    "Phú Mỹ": ["Tân Hải", "Tân Phước", "Phú Mỹ", "Tân Thành"],
    "Long Đất": ["Long Hải", "Long Điền", "Phước Hải", "Đất Đỏ"],
    "Châu Đức": ["Châu Pha", "Nghĩa Thành", "Ngãi Giao", "Kim Long", "Châu Đức", "Bình Giã", "Xuân Sơn"],
    "Xuyên Mộc": ["Hồ Tràm", "Xuyên Mộc", "Hòa Hội", "Bàu Lâm", "Hòa Hiệp", "Bình Châu"],
    "Côn Đảo": ["Côn Đảo"]
  };

  const routes = [
    ["Nhà Bè", "Quận 1", "Quận 4", "Quận 7", "Quận 8"],
    ["Quận 1", "Quận 3", "Quận 4", "Quận 5", "Bình Thạnh", "Phú Nhuận"],
    ["Quận 2", "Quận 9", "Thủ Đức", "Bình Thạnh"],
    ["Quận 3", "Quận 5", "Quận 10", "Phú Nhuận", "Tân Bình"],
    ["Quận 4", "Quận 7", "Quận 8"],
    ["Quận 5", "Quận 6", "Quận 8", "Quận 10", "Quận 11"],
    ["Quận 6", "Quận 8", "Quận 11", "Bình Tân", "Tân Phú"],
    ["Quận 7", "Quận 8", "Bình Chánh"],
    ["Quận 8", "Bình Chánh", "Bình Tân"],
    ["Quận 9", "Thủ Đức", "Dĩ An"],
    ["Quận 10", "Quận 11", "Tân Bình"],
    ["Quận 11", "Tân Bình", "Tân Phú"],
    ["Quận 12", "Gò Vấp", "Hóc Môn", "Tân Bình", "Tân Phú", "Thuận An", "Thủ Đức"],
    ["Bình Tân", "Bình Chánh", "Tân Phú"], ["Bình Thạnh", "Gò Vấp", "Phú Nhuận", "Thủ Đức"],
    ["Gò Vấp", "Phú Nhuận", "Tân Bình"], ["Phú Nhuận", "Tân Bình"], ["Tân Bình", "Tân Phú"],
    ["Thủ Đức", "Dĩ An", "Thuận An"], ["Bình Chánh", "Hóc Môn"], ["Củ Chi", "Hóc Môn", "Dầu Tiếng"],
    ["Dĩ An", "Thuận An", "Tân Uyên"], ["Thuận An", "Thủ Dầu Một", "Tân Uyên"],
    ["Thủ Dầu Một", "Bến Cát", "Tân Uyên"], ["Bến Cát", "Bàu Bàng", "Dầu Tiếng"],
    ["Tân Uyên", "Bắc Tân Uyên"], ["Bắc Tân Uyên", "Phú Giáo"], ["Phú Giáo", "Bàu Bàng"],
    ["Bàu Bàng", "Dầu Tiếng"], ["Vũng Tàu", "Bà Rịa", "Phú Mỹ", "Long Đất"],
    ["Bà Rịa", "Phú Mỹ", "Long Đất", "Châu Đức"], ["Phú Mỹ", "Châu Đức"], ["Long Đất", "Xuyên Mộc", "Châu Đức"],
    ["Châu Đức", "Xuyên Mộc"]
  ];
  const wardGroup = new Map();
  const aliases = new Map();
  for (const [group, wards] of Object.entries(groups)) {
    const name = normalize(group);
    aliases.set(name, group);
    if (name.startsWith("quan ")) aliases.set("q" + name.slice(5), group);
    for (const ward of wards) wardGroup.set(ward, group);
  }
  const nearby = new Map(Object.keys(groups).map(group => [group, new Set([group])]));
  for (const [origin, ...destinations] of routes) {
    for (const destination of destinations) {
      nearby.get(origin).add(destination);
      nearby.get(destination).add(origin);
    }
  }

  function areaGroup(value) {
    const ward = directory.getArea(value);
    if (ward) return wardGroup.get(ward.replace(/^(Phường|Xã|Đặc khu) /, ""));
    return aliases.get(normalize(value).replace(/^(huyen|thanh pho|tp\.?|thi xa)\s+/, ""));
  }

  function isNearby(origin, target) {
    if (!origin || !target) return false;
    const originWard = directory.getArea(origin);
    const targetWard = directory.getArea(target);
    if (originWard && originWard === targetWard) return true;
    return nearby.get(areaGroup(origin))?.has(areaGroup(target)) ?? false;
  }

  window.VillageNearby = { isNearby };
})();
