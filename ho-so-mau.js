(function () {
  "use strict";

  const catalog = window.VillageTags;
  const [marriage, love, together, apart, friendship, sport] = catalog.groups.find(group => group.id === "goals").labels;
  const sampleGoals = {
    "thinh-dao": [apart, friendship], "hong-nhung": [apart, friendship], "bich-duyen": [friendship],
    "quoc-dung": [marriage, together, friendship, sport], "ngoc-mai": [apart, friendship, sport],
    "thanh-tam": [love, apart, friendship], "minh-an": [apart, friendship, sport],
    "minh-anh": [marriage, apart, friendship], "hoang-nam": [love, together, friendship], "thu-ha": [friendship],
    "khue-tu": [apart, friendship], "gia-huy": [marriage, together], "duc-minh": [marriage, apart, sport],
    "van-phuc": [marriage, together, friendship, sport], "bao-long": [love, friendship, sport],
    "anh-khoa": [marriage, together], "mai-linh": [love, apart, friendship, sport],
    "ngoc-tram": [marriage, together], "thanh-thao": [apart, friendship, sport], "y-lan": [love, friendship],
    "an-nhien": [love, apart], "tu-van": [marriage, apart, friendship, sport]
  };
  const selections = {
    "thinh-dao": {
      work: ["Tư vấn tài chính cá nhân"],
      interests: ["Cà phê", "Đọc sách", "Du lịch", "Chơi nhạc cụ", "Phim ảnh", "Nấu ăn"],
      personality: ["Điềm tĩnh", "Biết lắng nghe", "Thích trò chuyện sâu", "Có trách nhiệm", "Tôn trọng riêng tư"],
      lifestyle: ["Ưu tiên gia đình", "Không hút thuốc", "Thích mua sắm", "Không uống rượu bia"],
      sports: ["Đi bộ đường dài"]
    },
    "hong-nhung": {
      work: ["Luật sư"],
      interests: ["Đọc sách", "Cà phê", "Xem kịch", "Chụp ảnh", "Viết lách", "Khám phá ẩm thực"],
      personality: ["Thẳng thắn", "Biết lắng nghe", "Độc lập", "Thích trò chuyện sâu", "Tôn trọng riêng tư"],
      lifestyle: ["Ưu tiên gia đình", "Không hút thuốc", "Thích mua sắm", "Không uống rượu bia"],
      sports: ["Yoga"]
    },
    "bich-duyen": {
      work: ["Chăm sóc gia đình"],
      interests: ["Nấu ăn", "Làm bánh", "Trồng cây", "Cắm hoa", "Chăm thú cưng", "Âm nhạc"],
      personality: ["Ấm áp", "Kiên nhẫn", "Chu đáo", "Biết lắng nghe", "Tình cảm"],
      lifestyle: ["Ưu tiên gia đình", "Thích tự nấu ăn", "Thích đi bộ", "Không uống rượu bia"],
      sports: ["Yoga"]
    },
    "quoc-dung": {
      work: ["Thợ điện"],
      interests: ["Cà phê", "Vẽ tranh", "Nấu ăn", "Âm nhạc", "Chăm thú cưng", "Du lịch"],
      personality: ["Có trách nhiệm", "Nhiệt tình", "Điềm tĩnh", "Hài hước", "Dễ gần"],
      lifestyle: ["Ưu tiên gia đình", "Không uống rượu bia", "Dậy sớm", "Không hút thuốc"],
      sports: ["Đạp xe", "Cầu lông"]
    },
    "ngoc-mai": {
      work: ["Kế toán"],
      interests: ["Đọc sách", "Làm bánh", "Cắm hoa", "Cà phê", "Xem kịch", "Nấu ăn"],
      personality: ["Chu đáo", "Kiên nhẫn", "Điềm tĩnh", "Có trách nhiệm", "Hướng nội"],
      lifestyle: ["Thích ở nhà", "Sống tối giản", "Thích tự nấu ăn", "Không hút thuốc"],
      sports: ["Yoga", "Pilates"]
    },
    "thanh-tam": {
      work: ["Nhân viên văn phòng"],
      interests: ["Chụp ảnh", "Du lịch", "Âm nhạc", "Khám phá ẩm thực", "Trồng cây", "Chơi nhạc cụ"],
      personality: ["Lạc quan", "Nhiệt tình", "Thích trải nghiệm", "Dễ gần", "Có trách nhiệm"],
      lifestyle: ["Không uống rượu bia", "Yêu thiên nhiên", "Thích đi đây đó", "Sống xanh"],
      sports: ["Đạp xe", "Đi bộ đường dài"]
    },
    "minh-an": {
      work: ["Lập trình"],
      interests: ["Chơi game", "Đọc sách", "Cà phê", "Thời trang", "Phim ảnh", "Chơi nhạc cụ"],
      personality: ["Tò mò", "Hướng nội", "Kiên nhẫn", "Sáng tạo", "Tôn trọng riêng tư"],
      lifestyle: ["Cú đêm", "Thích làm việc tại nhà", "Không hút thuốc", "Sống tối giản"],
      sports: ["Bơi lội", "Cầu lông"]
    },
    "minh-anh": {
      work: ["Giáo viên"],
      interests: ["Đọc sách", "Viết lách", "Phim ảnh", "Xem kịch", "Cà phê"],
      personality: ["Biết lắng nghe", "Kiên nhẫn", "Tò mò", "Ấm áp", "Có trách nhiệm"],
      lifestyle: ["Không uống rượu bia", "Thích mua sắm", "Thích đi bộ", "Không hút thuốc"],
      sports: ["Bơi lội", "Yoga"]
    },
    "hoang-nam": {
      work: ["Thiết kế"],
      interests: ["Vẽ tranh", "Trồng cây", "Du lịch", "Chụp ảnh", "Sưu tầm"],
      personality: ["Sáng tạo", "Thích trải nghiệm", "Hài hước", "Lạc quan", "Độc lập"],
      lifestyle: ["Yêu thiên nhiên", "Sống xanh", "Thích đi đây đó", "Không uống rượu bia"],
      sports: ["Leo núi", "Đạp xe"]
    },
    "thu-ha": {
      work: ["Kỹ thuật"],
      interests: ["Nấu ăn", "Trồng cây", "Chăm thú cưng", "Âm nhạc", "Đọc sách", "Cà phê"],
      personality: ["Ấm áp", "Chu đáo", "Kiên nhẫn", "Biết lắng nghe", "Tò mò"],
      lifestyle: ["Ưu tiên gia đình", "Thích tự nấu ăn", "Thích đi bộ", "Không uống rượu bia"],
      sports: ["Chạy bộ", "Yoga"]
    }
  };
  const sharedValues = ["Coi trọng gia đình", "Tôn trọng khác biệt", "Sẵn lòng giúp người khác"];
  const values = {
    "thinh-dao": [...sharedValues, "Sống có kế hoạch"],
    "hong-nhung": [...sharedValues, "Sống có kế hoạch"],
    "bich-duyen": [...sharedValues, "Sống chân thành", "Giữ lời hứa"],
    "quoc-dung": [...sharedValues, "Giữ lời hứa"],
    "ngoc-mai": ["Coi trọng gia đình", "Sống có kế hoạch", "Giữ lời hứa"],
    "thanh-tam": ["Sẵn lòng giúp người khác", "Tự do trải nghiệm", "Học hỏi suốt đời"],
    "minh-an": ["Tôn trọng ranh giới", "Học hỏi suốt đời", "Cân bằng công việc và cuộc sống"],
    "minh-anh": ["Tôn trọng khác biệt", "Học hỏi suốt đời", "Sẵn lòng giúp người khác"],
    "hoang-nam": ["Tự do trải nghiệm", "Tôn trọng khác biệt", "Tôn trọng ranh giới"],
    "thu-ha": [...sharedValues, "Sống chân thành", "Giữ lời hứa"]
  };
  const additionalMembers = [
    {
      id: "khue-tu", name: "Khuê Tú", gender: "Nữ", age: 39, area: "Xã Nhà Bè", avatar: "rose",
      groups: {
        work: ["Thiết kế"],
        values: [...sharedValues, "Sống có kế hoạch"],
        lifestyle: ["Ưu tiên gia đình", "Không hút thuốc", "Thích mua sắm", "Thích đi bộ"],
        personality: ["Điềm tĩnh", "Biết lắng nghe", "Có trách nhiệm", "Tôn trọng riêng tư", "Chu đáo"],
        interests: ["Cà phê", "Du lịch", "Nấu ăn", "Cắm hoa"],
        sports: ["Yoga"]
      }
    },
    {
      id: "gia-huy", name: "Gia Huy", gender: "Nam", age: 37, area: "Quận 2", avatar: "dog",
      groups: {
        work: ["Kỹ thuật"],
        values: [...sharedValues, "Tôn trọng ranh giới"],
        lifestyle: ["Ưu tiên gia đình", "Không hút thuốc", "Không uống rượu bia", "Yêu thiên nhiên"],
        personality: ["Điềm tĩnh", "Thích trò chuyện sâu", "Có trách nhiệm", "Tôn trọng riêng tư", "Sáng tạo"],
        interests: ["Cà phê", "Chụp ảnh", "Phim ảnh", "Trồng cây"],
        sports: ["Bơi lội"]
      }
    },
    {
      id: "duc-minh", name: "Đức Minh", gender: "Nam", age: 44, area: "Quận 9", avatar: "turtle",
      groups: {
        work: ["Lập trình"],
        values: ["Tôn trọng ranh giới", "Học hỏi suốt đời", "Cân bằng công việc và cuộc sống", "Giữ lời hứa"],
        lifestyle: ["Cú đêm", "Sống tối giản", "Không hút thuốc", "Chăm vận động"],
        personality: ["Tò mò", "Kiên nhẫn", "Sáng tạo", "Điềm tĩnh", "Thẳng thắn"],
        interests: ["Đọc sách", "Thời trang", "Phim ảnh", "Âm nhạc", "Chơi game"],
        sports: ["Bơi lội", "Cầu lông"]
      }
    },
    {
      id: "van-phuc", name: "Văn Phúc", gender: "Nam", age: 46, area: "Xã Nhà Bè", avatar: "duck",
      groups: {
        work: ["Vận hành"],
        values: ["Coi trọng gia đình", "Sẵn lòng giúp người khác", "Sống chân thành", "Giữ lời hứa"],
        lifestyle: ["Ưu tiên gia đình", "Thích tự nấu ăn", "Không uống rượu bia", "Dậy sớm"],
        personality: ["Ấm áp", "Kiên nhẫn", "Có trách nhiệm", "Biết lắng nghe", "Dễ gần"],
        interests: ["Nấu ăn", "Trồng cây", "Cà phê", "Vẽ tranh", "Sưu tầm"],
        sports: ["Đạp xe"]
      }
    },
    {
      id: "bao-long", name: "Bảo Long", gender: "Nam", age: 35, area: "Gò Vấp", avatar: "cat",
      groups: {
        work: ["Nhiếp ảnh"],
        values: ["Sẵn lòng giúp người khác", "Tự do trải nghiệm", "Học hỏi suốt đời", "Cân bằng công việc và cuộc sống"],
        lifestyle: ["Không uống rượu bia", "Yêu thiên nhiên", "Thích đi đây đó", "Chăm vận động"],
        personality: ["Nhiệt tình", "Thích trải nghiệm", "Dễ gần", "Hài hước", "Hướng ngoại"],
        interests: ["Chụp ảnh", "Du lịch", "Chăm thú cưng", "Phim ảnh", "Chơi nhạc cụ"],
        sports: ["Leo núi", "Đạp xe"]
      }
    },
    {
      id: "anh-khoa", name: "Anh Khoa", gender: "Nam", age: 51, area: "Quận 2", avatar: "turtle",
      groups: {
        work: ["Xây dựng"],
        values: ["Tự do trải nghiệm", "Tôn trọng khác biệt", "Tôn trọng ranh giới", "Giữ lời hứa"],
        lifestyle: ["Yêu thiên nhiên", "Sống xanh", "Thích đi đây đó", "Dậy sớm"],
        personality: ["Sáng tạo", "Thích trải nghiệm", "Lạc quan", "Thẳng thắn", "Điềm tĩnh"],
        interests: ["Trồng cây", "Du lịch", "Chụp ảnh", "Vẽ tranh", "Đọc sách"],
        sports: ["Đi bộ đường dài"]
      }
    },
    {
      id: "mai-linh", name: "Mai Linh", gender: "Nữ", age: 34, area: "Gò Vấp", avatar: "cat",
      groups: {
        work: ["Giáo viên"],
        values: ["Sẵn lòng giúp người khác", "Tự do trải nghiệm", "Học hỏi suốt đời", "Sống chân thành"],
        lifestyle: ["Yêu thiên nhiên", "Thích đi đây đó", "Sống xanh", "Chăm vận động"],
        personality: ["Lạc quan", "Thích trải nghiệm", "Dễ gần", "Tò mò", "Hài hước"],
        interests: ["Chụp ảnh", "Du lịch", "Trồng cây", "Thời trang"],
        sports: ["Đi bộ đường dài", "Leo núi"]
      }
    },
    {
      id: "ngoc-tram", name: "Ngọc Trâm", gender: "Nữ", age: 42, area: "Quận 9", avatar: "rabbit",
      groups: {
        work: ["Nhân sự"],
        values: ["Coi trọng gia đình", "Sẵn lòng giúp người khác", "Sống chân thành", "Cân bằng công việc và cuộc sống"],
        lifestyle: ["Ưu tiên gia đình", "Thích tự nấu ăn", "Thích đi bộ", "Sống xanh"],
        personality: ["Ấm áp", "Chu đáo", "Biết lắng nghe", "Nhiệt tình", "Hài hước"],
        interests: ["Nấu ăn", "Làm bánh", "Cắm hoa", "Chăm thú cưng", "Thời trang"],
        sports: ["Pilates"]
      }
    },
    {
      id: "thanh-thao", name: "Thanh Thảo", gender: "Nữ", age: 47, area: "Xã Nhà Bè", avatar: "rose",
      groups: {
        work: ["Kế toán"],
        values: ["Coi trọng gia đình", "Sống có kế hoạch", "Giữ lời hứa", "Tôn trọng ranh giới"],
        lifestyle: ["Thích ở nhà", "Sống tối giản", "Thích tự nấu ăn", "Thích mua sắm"],
        personality: ["Chu đáo", "Kiên nhẫn", "Điềm tĩnh", "Hướng nội", "Biết lắng nghe"],
        interests: ["Đọc sách", "Làm bánh", "Chụp ảnh", "Chơi nhạc cụ", "Nấu ăn"],
        sports: ["Pilates"]
      }
    },
    {
      id: "y-lan", name: "Ỷ Lan", gender: "Nữ", age: 53, area: "Gò Vấp", avatar: "rabbit",
      groups: {
        work: ["Ẩm thực"],
        values: ["Tôn trọng khác biệt", "Sẵn lòng giúp người khác", "Giữ lời hứa", "Sống chân thành"],
        lifestyle: ["Thích tự nấu ăn", "Thích đi bộ", "Không uống rượu bia", "Yêu thiên nhiên"],
        personality: ["Ấm áp", "Chu đáo", "Kiên nhẫn", "Sáng tạo", "Độc lập"],
        interests: ["Nấu ăn", "Trồng cây", "Âm nhạc", "Làm bánh", "Vẽ tranh"],
        sports: ["Yoga", "Đi bộ đường dài"]
      }
    },
    {
      id: "an-nhien", name: "An Nhiên", gender: "Nữ", age: 36, area: "Quận 2", avatar: "cat",
      groups: {
        work: ["Truyền thông"],
        values: ["Tôn trọng khác biệt", "Học hỏi suốt đời", "Tôn trọng ranh giới", "Sống chân thành"],
        lifestyle: ["Thích mua sắm", "Thích đi bộ", "Không hút thuốc", "Thích làm việc tại nhà"],
        personality: ["Biết lắng nghe", "Kiên nhẫn", "Tò mò", "Sáng tạo", "Độc lập"],
        interests: ["Đọc sách", "Viết lách", "Phim ảnh", "Thời trang"],
        sports: ["Bơi lội"]
      }
    },
    {
      id: "tu-van", name: "Tú Vân", gender: "Nữ", age: 40, area: "Quận 9", avatar: "duck",
      groups: {
        work: ["Y tế"],
        values: ["Coi trọng gia đình", "Tôn trọng khác biệt", "Sống có kế hoạch", "Giữ lời hứa"],
        lifestyle: ["Ưu tiên gia đình", "Không hút thuốc", "Thích mua sắm", "Chăm vận động"],
        personality: ["Điềm tĩnh", "Có trách nhiệm", "Biết lắng nghe", "Tôn trọng riêng tư", "Kiên nhẫn"],
        interests: ["Đọc sách", "Du lịch", "Cắm hoa", "Âm nhạc", "Vẽ tranh"],
        sports: ["Chạy bộ"]
      }
    }
  ];
  const groupSelections = [
    ...Object.entries(selections).map(([id, groups]) => [id, { ...groups, values: values[id] }]),
    ...additionalMembers.map(({ id, groups }) => [id, groups])
  ];
  const sportsTags = catalog.tags.filter(tag => tag.group === "sports");
  const profiles = Object.fromEntries(groupSelections.map(([id, groups], index) => {
    const selected = catalog.tags.filter(tag => !tag.private &&
      (tag.group === "goals" ? sampleGoals[id] : groups[tag.group])?.includes(tag.label));
    const offset = index % sportsTags.length;
    const additional = [...sportsTags.slice(offset), ...sportsTags.slice(0, offset)].filter(tag => !selected.includes(tag));
    return [id, [...selected, ...additional].slice(0, catalog.minimum)];
  }));

  function renderTags(section, tags) {
    if (!tags?.length) return;
    const list = section.querySelector(".chips");
    list.replaceChildren(...tags.map(tag => {
      const item = document.createElement("li");
      item.className = "chip";
      item.textContent = catalog.displayLabel(tag);
      return item;
    }));
    section.hidden = false;
  }

  window.VillageDemoProfiles = { profiles, additionalMembers, renderTags };
  const own = document.querySelector("[data-demo-profile]");
  if (own) renderTags(own, profiles[own.dataset.demoProfile]);
})();
