(function () {
  "use strict";

  const sensitiveLabels = [
    "Đang nợ nhiều", "Đang nợ ít", "Đang có bệnh nặng", "Đang có bệnh nhẹ",
    "Có mùi hôi cơ thể", "Ngủ ngáy to"
  ];
  const searchGoals = [
    "Kết hôn", "Chỉ yêu, không cưới", "Cùng nhau già đi 24/7", "Yêu nhưng ở riêng",
    "Bạn cùng nhân sinh quan không phân biệt giới tính", "Tìm bạn tập thể thao"
  ];
  const groups = [
    { id: "goals", label: "Mục tiêu tìm kiếm", required: true, labels: searchGoals },
    {
      id: "interests",
      label: "Sở thích",
      required: true,
      labels: [
        "Đọc sách", "Phim ảnh", "Âm nhạc", "Du lịch", "Nấu ăn", "Chụp ảnh",
        "Cà phê", "Vẽ tranh", "Chơi game", "Làm bánh", "Trồng cây",
        "Thời trang", "Sưu tầm", "Xem kịch", "Chơi nhạc cụ",
        "Khám phá ẩm thực", "Viết lách", "Chăm thú cưng", "Cắm hoa"
      ]
    },
    {
      id: "films",
      label: "Xem phim gì",
      labels: [
        "Mỹ", "Trung Quốc", "Việt Nam", "Thái Lan", "Hàn Quốc", "Nhật Bản",
        "Tình cảm", "Hài hước", "Kinh dị", "Hành động", "Hoạt hình", "AI"
      ]
    },
    {
      id: "music",
      label: "Nghe nhạc gì",
      labels: [
        "Mỹ", "Trung Quốc", "Việt Nam", "Hàn Quốc", "Pop ballad", "Bolero",
        "Jazz", "Rock", "Rap", "Remix", "Acoustic"
      ]
    },
    {
      id: "personality",
      label: "Tính cách",
      labels: [
        "Hướng nội", "Hướng ngoại", "Hài hước", "Điềm tĩnh", "Biết lắng nghe",
        "Nhiệt tình", "Tình cảm", "Thẳng thắn", "Tò mò", "Thích trải nghiệm",
        "Sáng tạo", "Kiên nhẫn", "Chu đáo", "Lạc quan", "Thích trò chuyện sâu",
        "Tôn trọng riêng tư", "Dễ gần", "Có trách nhiệm", "Độc lập", "Ấm áp",
        "OCD nhẹ", "OCD nặng", "Nóng tính", "Mỏ hỗn"
      ]
    },
    {
      id: "values",
      label: "Giá trị sống",
      labels: [
        "Coi trọng gia đình", "Tôn trọng khác biệt", "Giữ lời hứa", "Sống chân thành",
        "Sẵn lòng giúp người khác", "Học hỏi suốt đời", "Cân bằng công việc và cuộc sống",
        "Tôn trọng ranh giới", "Sống có kế hoạch", "Tự do trải nghiệm"
      ]
    },
    {
      id: "lifestyle",
      label: "Lối sống",
      labels: [
        "Thích ở nhà", "Dậy sớm", "Cú đêm", "Sống tối giản", "Không hút thuốc",
        "Không uống rượu bia", "Ăn chay", "Yêu động vật", "Yêu thiên nhiên",
        "Thích đi bộ", "Chăm vận động", "Thích làm việc tại nhà",
        "Thích đi đây đó", "Ưu tiên gia đình", "Sống xanh", "Thích tự nấu ăn", "Thích mua sắm"
      ]
    },
    {
      id: "sports",
      label: "Thể thao",
      labels: [
        "Chạy bộ", "Cầu lông", "Bơi lội", "Đạp xe", "Yoga", "Tập gym", "Bóng đá",
        "Bóng rổ", "Bóng chuyền", "Tennis", "Pickleball", "Leo núi", "Võ thuật",
        "Nhảy", "Pilates", "Đi bộ đường dài"
      ]
    },
    {
      id: "work",
      label: "Nghề nghiệp",
      required: true,
      labels: [
        "Lập trình", "Thiết kế", "Giáo dục", "Y tế", "Kinh doanh", "Tài chính",
        "Nhân sự", "Ngân hàng", "Truyền thông", "Kỹ thuật", "Dịch vụ khách hàng",
        "Nghề tự do", "Nghiên cứu", "Ẩm thực", "Nhiếp ảnh", "Nông nghiệp",
        "Nghệ thuật", "Luật", "Du lịch và khách sạn", "Vận hành", "Xây dựng",
        "Chăm sóc gia đình", "Tư vấn tài chính cá nhân", "Kế toán", "Nhân viên văn phòng",
        "Thợ điện", "Giáo viên", "Luật sư", "Kinh doanh tự do", "Công an", "Bộ đội", "Shipper"
      ]
    },
    {
      id: "beliefs",
      label: "Tôn giáo",
      labels: [
        "Phật giáo", "Công giáo", "Tin Lành", "Cao Đài", "Hòa Hảo",
        "Hồi giáo", "Tín ngưỡng dân gian", "Không theo tôn giáo",
        "Tôn trọng mọi tôn giáo", "Xin giữ riêng tư", "Tin tâm linh"
      ]
    },
    { id: "private", label: "Bí mật", private: true, labels: sensitiveLabels }
  ];

  function normalize(text) {
    return text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/đ/g, "d").trim();
  }

  const tagId = (group, label) => group + ":" + normalize(label).replaceAll(" ", "-");
  const tags = groups.flatMap(group => group.labels.map(label => ({
    id: tagId(group.id, label),
    group: group.id,
    label,
    private: group.private === true,
    search: normalize(label)
  })));
  const byId = new Map(tags.map(tag => [tag.id, tag]));
  const legacyIds = new Map(searchGoals.map(label => [tagId("connection-goals", label), tagId("goals", label)]));
  legacyIds.set(tagId("connection-goals", "Sống chung 24/7"), tagId("goals", "Cùng nhau già đi 24/7"));
  legacyIds.set(tagId("goals", "Tìm bạn tập luyện"), tagId("goals", "Tìm bạn tập thể thao"));
  const currentId = id => legacyIds.get(id) ?? id;

  function displayLabel(tag) {
    if (tag.group === "films") return tag.label + " (phim)";
    if (tag.group === "music") return tag.label + " (nhạc)";
    return tag.label;
  }

  function getPublicTags(savedTags, plan = "vip") {
    const ids = (savedTags ?? []).map(tag => tagId(tag.group, tag.label));
    return getSelection(ids, plan).map(id => byId.get(id)).filter(tag => !tag.private);
  }
  const limits = { standard: 30, vip: 100 };
  const minimum = 30;
  const requiredGroups = groups.filter(group => group.required);

  function getSelection(ids, plan) {
    if (!Array.isArray(ids)) return [];
    const selected = [...new Set(ids.map(currentId).filter(id => byId.has(id)))];
    if (selected.length <= limits[plan]) return selected;
    const required = requiredGroups.map(group => selected.find(id => byId.get(id).group === group.id)).filter(Boolean);
    return [...new Set([...required, ...selected])].slice(0, limits[plan]);
  }

  function toggleTag(ids, id, plan) {
    if (ids.includes(id)) return ids.filter(selected => selected !== id);
    if (!byId.has(id) || ids.length >= limits[plan]) return ids;
    return [...ids, id];
  }

  function getProgress(ids, plan) {
    const selectedGroups = new Set(ids.map(id => byId.get(id)?.group));
    const hasMinimum = ids.length >= minimum;
    const groupChecks = Object.fromEntries(requiredGroups.map(group => [
      group.id, selectedGroups.has(group.id)
    ]));
    const completed = Number(hasMinimum) + Object.values(groupChecks).filter(Boolean).length;
    const total = requiredGroups.length + 1;
    return {
      hasMinimum,
      groupChecks,
      completed,
      total,
      ready: completed === total && ids.length <= limits[plan]
    };
  }

  const catalog = { groups, tags, byId, limits, minimum, sensitiveLabels, normalize, displayLabel, getPublicTags, getSelection, toggleTag, getProgress };
  if (typeof module === "object" && module.exports) {
    module.exports = catalog;
  } else {
    window.VillageTags = catalog;
  }
})();
