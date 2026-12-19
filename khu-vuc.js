(function () {
  "use strict";

  // Nghị quyết 1685/NQ-UBTVQH15, danh mục TP. Hồ Chí Minh sau sắp xếp.
  // https://tphcm.chinhphu.vn/danh-sach-chinh-thuc-168-phuong-xa-cua-tphcm-sau-sap-xep-101250617000144317.htm
  const types = [
    ["Phường", [
      "An Đông", "An Hội Đông", "An Hội Tây", "An Khánh", "An Lạc",
      "An Nhơn", "An Phú", "An Phú Đông", "Bà Rịa", "Bàn Cờ",
      "Bảy Hiền", "Bến Cát", "Bến Thành", "Bình Cơ", "Bình Dương",
      "Bình Đông", "Bình Hòa", "Bình Hưng Hòa", "Bình Lợi Trung", "Bình Phú",
      "Bình Quới", "Bình Tân", "Bình Tây", "Bình Thạnh", "Bình Thới",
      "Bình Tiên", "Bình Trị Đông", "Bình Trưng", "Cát Lái", "Cầu Kiệu",
      "Cầu Ông Lãnh", "Chánh Hiệp", "Chánh Hưng", "Chánh Phú Hòa", "Chợ Lớn",
      "Chợ Quán", "Dĩ An", "Diên Hồng", "Đông Hòa", "Đông Hưng Thuận",
      "Đức Nhuận", "Gia Định", "Gò Vấp", "Hạnh Thông", "Hiệp Bình",
      "Hòa Bình", "Hòa Hưng", "Hòa Lợi", "Khánh Hội", "Lái Thiêu",
      "Linh Xuân", "Long Bình", "Long Hương", "Long Nguyên", "Long Phước",
      "Long Trường", "Minh Phụng", "Nhiêu Lộc", "Phú An", "Phú Định",
      "Phú Lâm", "Phú Lợi", "Phú Mỹ", "Phú Nhuận", "Phú Thạnh",
      "Phú Thọ", "Phú Thọ Hòa", "Phú Thuận", "Phước Long", "Phước Thắng",
      "Rạch Dừa", "Sài Gòn", "Tam Bình", "Tam Long", "Tam Thắng",
      "Tăng Nhơn Phú", "Tân Bình", "Tân Định", "Tân Đông Hiệp", "Tân Hải",
      "Tân Hiệp", "Tân Hòa", "Tân Hưng", "Tân Khánh", "Tân Mỹ",
      "Tân Phú", "Tân Phước", "Tân Sơn", "Tân Sơn Hòa", "Tân Sơn Nhất",
      "Tân Sơn Nhì", "Tân Tạo", "Tân Thành", "Tân Thới Hiệp", "Tân Thuận",
      "Tân Uyên", "Tây Nam", "Tây Thạnh", "Thạnh Mỹ Tây", "Thông Tây Hội",
      "Thới An", "Thới Hòa", "Thủ Dầu Một", "Thủ Đức", "Thuận An",
      "Thuận Giao", "Trung Mỹ Tây", "Vĩnh Hội", "Vĩnh Tân", "Vũng Tàu",
      "Vườn Lài", "Xóm Chiếu", "Xuân Hòa",
    ]],
    ["Xã", [
      "An Long", "An Nhơn Tây", "An Thới Đông", "Bà Điểm", "Bàu Bàng",
      "Bàu Lâm", "Bắc Tân Uyên", "Bình Chánh", "Bình Châu", "Bình Giã",
      "Bình Hưng", "Bình Khánh", "Bình Lợi", "Bình Mỹ", "Cần Giờ",
      "Châu Đức", "Châu Pha", "Củ Chi", "Dầu Tiếng", "Đất Đỏ",
      "Đông Thạnh", "Hiệp Phước", "Hòa Hiệp", "Hòa Hội", "Hóc Môn",
      "Hồ Tràm", "Hưng Long", "Kim Long", "Long Điền", "Long Hải",
      "Long Hòa", "Long Sơn", "Minh Thạnh", "Ngãi Giao", "Nghĩa Thành",
      "Nhà Bè", "Nhuận Đức", "Phú Giáo", "Phú Hòa Đông", "Phước Hải",
      "Phước Hòa", "Phước Thành", "Tân An Hội", "Tân Nhựt", "Tân Vĩnh Lộc",
      "Thái Mỹ", "Thanh An", "Thạnh An", "Thường Tân", "Trừ Văn Thố",
      "Vĩnh Lộc", "Xuân Sơn", "Xuân Thới Sơn", "Xuyên Mộc",
    ]],
    ["Đặc khu", [
      "Côn Đảo",
    ]],
  ];

  function normalize(value) {
    return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase()
      .replace(/đ/g, "d").trim().replace(/\s+/g, " ");
  }

  const areas = types.flatMap(([type, names]) => names.map(name => ({
    name,
    label: type + " " + name
  }))).sort((first, second) => first.name.localeCompare(second.name, "vi"));

  function getArea(value) {
    const exact = value.trim().normalize("NFC").toLocaleLowerCase("vi");
    const direct = areas.find(area => [area.label, area.name].some(label => label.toLocaleLowerCase("vi") === exact));
    if (direct) return direct.label;
    const query = normalize(value);
    return areas.find(area => normalize(area.label) === query)?.label ??
      areas.find(area => normalize(area.name) === query)?.label ?? "";
  }

  function searchAreas(value) {
    const query = normalize(value);
    if (!query) return areas;
    const starts = query.split(" ");
    return areas.filter(area => [area.name, area.label].some(text => {
      const words = normalize(text).split(" ");
      return words.some((word, index) => starts.every((part, offset) => words[index + offset]?.startsWith(part)));
    }));
  }

  function connectPicker(input, list, error, onSelect) {
    let matches = [];
    let active = -1;

    function validate() {
      const invalid = Boolean(input.value.trim() && !getArea(input.value));
      input.setAttribute("aria-invalid", String(invalid));
      error.textContent = invalid ? "Chọn một địa danh trong danh sách TP.HCM." : "";
    }

    function close() {
      list.hidden = true;
      input.setAttribute("aria-expanded", "false");
      input.removeAttribute("aria-activedescendant");
    }

    function show() {
      matches = searchAreas(input.value);
      active = -1;
      input.removeAttribute("aria-activedescendant");
      list.replaceChildren(...matches.map((area, index) => {
        const option = document.createElement("li");
        option.id = list.id + "-" + index;
        option.setAttribute("role", "option");
        option.setAttribute("aria-selected", "false");
        option.dataset.index = index;
        option.textContent = area.label;
        return option;
      }));
      if (!matches.length) {
        const empty = document.createElement("li");
        empty.setAttribute("role", "presentation");
        empty.textContent = "Không tìm thấy địa danh.";
        list.append(empty);
      }
      list.hidden = false;
      list.scrollTop = 0;
      input.setAttribute("aria-expanded", "true");
    }

    function select(index) {
      input.value = matches[index].label;
      close();
      validate();
      onSelect();
    }

    input.addEventListener("focus", show);
    input.addEventListener("click", () => {
      if (list.hidden) show();
    });
    input.addEventListener("input", () => {
      error.textContent = "";
      input.removeAttribute("aria-invalid");
      show();
    });
    input.addEventListener("blur", () => {
      close();
      const canonical = getArea(input.value);
      if (canonical && canonical !== input.value) {
        input.value = canonical;
        onSelect();
      }
      validate();
    });
    input.addEventListener("keydown", event => {
      if (event.key === "Escape" && !list.hidden) {
        event.preventDefault();
        close();
      }
      if (event.key === "Enter" && !list.hidden && (active >= 0 || matches.length === 1)) {
        event.preventDefault();
        select(active >= 0 ? active : 0);
      }
      if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
      if (list.hidden) show();
      if (!matches.length) return;
      event.preventDefault();
      if (active >= 0) list.children[active].setAttribute("aria-selected", "false");
      const step = event.key === "ArrowDown" ? 1 : -1;
      const start = active < 0 && step < 0 ? 0 : active;
      active = (start + step + matches.length) % matches.length;
      const option = list.children[active];
      option.setAttribute("aria-selected", "true");
      input.setAttribute("aria-activedescendant", option.id);
      option.scrollIntoView({ block: "nearest" });
    });
    list.addEventListener("pointerdown", event => {
      if (event.target.closest("[data-index]")) event.preventDefault();
    });
    list.addEventListener("click", event => {
      const option = event.target.closest("[data-index]");
      if (option) select(Number(option.dataset.index));
    });
    return { close, validate };
  }

  const directory = { areas, getArea, searchAreas, connectPicker };
  if (typeof module === "object" && module.exports) {
    module.exports = directory;
  } else {
    window.VillageAreas = directory;
  }
})();
