(function () {
  "use strict";

  const storageKey = "langthanhxuan.demo.seeds.v1";
  const welcomeReward = 100;
  const dayInMilliseconds = 24 * 60 * 60 * 1000;
  const saigonOffset = 7 * 60 * 60 * 1000;
  const matchPrice = 10;
  const vipMonths = { quarter: 3, year: 12 };
  const itemPrice = 100;
  const itemOfferMax = 500;
  const itemOfferWindow = 7 * dayInMilliseconds;
  const itemWordLimit = 100;
  const itemPhotoLimit = 550_000;
  const nhungId = "hong-nhung";
  const duyenId = "bich-duyen";
  const careDemo = {
    job: "hong-nhung-viec-nha",
    title: "Giúp việc nhà",
    day: "Sáng Chủ nhật",
    amount: 500,
    requester: "Hồng Nhung",
    helper: "Bích Duyên",
    requesterEmail: "hong-nhung@example.test",
    requesterZalo: "09•• ••• 101",
    helperZalo: "09•• ••• 102",
    previousHelps: 3,
    previousEarned: 1500,
    consultations: [
      { name: "Minh An", url: "./thanh-vien.html?tv=minh-an", amount: 300 },
      { name: "Thu Hà", url: "./thanh-vien.html?tv=thu-ha", amount: 300 }
    ]
  };
  const helpRequests = [
    {
      id: "thinh-dao", member: "Thịnh Đào", initials: "TĐ", occupation: "Tư vấn tài chính cá nhân", area: "Xã Nhà Bè", color: "mint", avatar: "dog",
      jobs: [
        { id: "thinh-dao-trong-tre", title: "Trông bé 6 tuổi", detail: "Tối thứ Bảy, 18:00–22:00" },
        { id: "thinh-dao-bong-den", title: "Thay 8 bóng đèn", helperId: "quoc-dung" },
        { id: "thinh-dao-khoa-cua", title: "Sửa khóa cửa" }
      ]
    },
    {
      id: "hong-nhung", member: "Hồng Nhung", initials: "HN", occupation: "Luật sư", area: "Quận 8", color: "clay", avatar: "rose",
      jobs: [
        { id: careDemo.job, title: careDemo.title, detail: careDemo.day },
        { id: "hong-nhung-bong-den", title: "Thay 5 bóng đèn", helperId: "quoc-dung" }
      ]
    },
    {
      id: "ngoc-mai", member: "Ngọc Mai", initials: "NM", occupation: "Kế toán", area: "Quận 7", color: "sand", avatar: "rabbit",
      jobs: [
        { id: "ngoc-mai-ke-sach", title: "Lắp một kệ sách nhỏ", detail: "Chiều thứ Bảy" }
      ]
    },
    {
      id: "thanh-tam", member: "Thanh Tâm", initials: "TT", occupation: "Nhân viên văn phòng", area: "Bình Thạnh", color: "mint", avatar: "turtle",
      jobs: [
        { id: "thanh-tam-do-cu", title: "Phụ chuyển đồ quyên góp", detail: "Sáng Chủ nhật" }
      ]
    }
  ];
  const previousTransferIds = new Map([
    ["minh-anh", "thu-vien"], ["hoang-nam", "vuon"], ["thu-ha", "may-tinh"]
  ]);
  const members = [
    { id: duyenId, name: careDemo.helper, initials: "BD", occupation: "Chăm sóc gia đình", area: "Quận 8", color: "mint", profile: "./bich-duyen.html" },
    { id: "minh-anh", name: "Minh Anh", initials: "MA", helps: 24, seeds: 820, color: "mint", avatar: "cat", profile: "./thanh-vien.html?tv=minh-anh" },
    { id: "hoang-nam", name: "Hoàng Nam", initials: "HN", helps: 19, seeds: 650, color: "clay", avatar: "duck", profile: "./thanh-vien.html?tv=hoang-nam" },
    { id: "thu-ha", name: "Thu Hà", initials: "TH", area: "Quận 8", helps: 16, seeds: 510, color: "sand", avatar: "rabbit", profile: "./thanh-vien.html?tv=thu-ha" }
  ];
  const activeHelpers = {
    "quoc-dung": { name: "Quốc Dũng", occupation: "Thợ điện", avatar: "duck" }
  };
  const activeHelp = helpRequests.flatMap(requester => requester.jobs
    .filter(job => job.helperId)
    .map(job => ({ job, requester, helper: activeHelpers[job.helperId] })));
  const sampleItemRequests = [
    { id: "ban-hoc", owner: duyenId, description: "Bàn học cho bé lớp 1" },
    { id: "noi-com", owner: duyenId, description: "Nồi cơm điện đủ dùng cho hai mẹ con" },
    { id: "may-say", owner: "thu-ha", description: "Máy sấy tóc" }
  ];
  const sampleItemOffers = [
    { id: "may-giat", owner: "thinh-dao", title: "Máy giặt", description: "Máy giặt cửa trên còn dùng được.", photo: "./assets/may-giat.jpg", illustrated: true, amount: 500, pickupArea: "Xã Nhà Bè" },
    { id: "sofa", owner: "hoang-nam", title: "Bộ sofa", description: "Bộ sofa vải còn dùng được, có thể đến xem trước khi nhận.", photo: "./assets/sofa.jpg", illustrated: true, amount: 250, pickupArea: "Bình Thạnh" }
  ];
  const fundRewards = [
    {
      id: "workshop-lam-banh-quin", type: "Workshop", title: "Workshop làm bánh của cô Quin",
      detail: "Phiếu tham gia miễn phí. Mỗi buổi workshop sử dụng tối đa 5 phiếu.", amount: 100, stock: 100
    },
    {
      id: "workshop-lam-gom-mai", type: "Workshop", title: "Workshop làm gốm của cô Mai",
      detail: "Phiếu tham gia miễn phí. Mỗi buổi workshop sử dụng tối đa 2 phiếu.", amount: 100, stock: 50
    },
    {
      id: "hoc-bong-500k", type: "Học bổng", title: "Học bổng trị giá 500.000 đ",
      detail: "Giảm 500.000 đ học phí khi đăng ký khóa học tại trường.", amount: 500
    },
    {
      id: "hoc-ve-co-huong", type: "Lớp học", title: "2 buổi học vẽ 1:1 với cô Hương",
      detail: "Học trực tiếp với cô Hương tại Tân Phú.", amount: 600
    },
    {
      id: "tour-can-tho", type: "Tour du lịch", title: "Tour Cần Thơ miễn phí",
      detail: "Một suất tham gia chuyến đi Cần Thơ miễn phí.", amount: 500, stock: 50
    },
    {
      id: "voucher-tour-phan-thiet", type: "Voucher du lịch", title: "Voucher giảm giá tour Phan Thiết",
      detail: "Giảm giá chuyến đi Phan Thiết cùng Làng Độc Thân Sài Gòn.", amount: 500, stock: 5
    },
    {
      id: "voucher-gala-du-thuyen", type: "Voucher sự kiện", title: "Voucher giảm giá tiệc gala buffet trên du thuyền",
      detail: "Giảm giá tiệc gala buffet trên du thuyền của Làng Độc Thân.", amount: 100, stock: 20
    },
    {
      id: "voucher-ao-tam-thu", type: "Voucher đối tác", title: "Voucher Áo Tắm Thu Bontique",
      detail: "Giảm 100% cho một sản phẩm có giá dưới 500.000 đ tại Áo Tắm Thu Bontique.", amount: 500, stock: 10
    }
  ];

  function read() {
    const fallback = {
      balance: 0, welcome: 0, claims: {}, transfers: {}, accepted: {},
      lastDailyClaim: null, memberId: "", memberPlan: "standard", memberContact: null, referrals: [], vipExpiresAt: 0,
      careStage: "open", careCompletions: {}, careRatings: {}, careReceiptNumber: 0, successfulHelps: 0,
      itemRequests: [], itemOffers: [], lastExchanges: {}, matchSearches: {}, fundRedemptions: []
    };
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey));
      const state = { ...fallback, ...saved };
      if (state.careStage === "settled" && !hasExchange(state, nhungId, duyenId)) {
        recordExchange(state, nhungId, duyenId);
        save(state);
      }
      return state;
    } catch {
      return fallback;
    }
  }

  function save(state, amount) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(state));
      return { ok: true, amount };
    } catch {
      return { ok: false, message: "Trình duyệt chưa cho phép lưu thay đổi." };
    }
  }

  function pairKey(first, second) {
    return [first, second].sort().join(":");
  }

  function hasExchange(state, first, second) {
    return Object.hasOwn(state.lastExchanges, pairKey(first, second));
  }

  function oneMonthAfter(timestamp) {
    const local = new Date(timestamp + saigonOffset);
    const day = local.getUTCDate();
    local.setUTCDate(1);
    local.setUTCMonth(local.getUTCMonth() + 1);
    const end = new Date(Date.UTC(local.getUTCFullYear(), local.getUTCMonth() + 1, 0)).getUTCDate();
    local.setUTCDate(Math.min(day, end));
    return local.getTime() - saigonOffset;
  }

  function exchangeError(state, first, second, now = Date.now()) {
    if (first === second) return "Bạn không thể giao dịch với chính mình.";
    if (hasExchange(state, first, second) && now < oneMonthAfter(state.lastExchanges[pairKey(first, second)])) {
      return "Hai người đã giao dịch trong vòng một tháng. Hãy chọn một người khác.";
    }
    return "";
  }

  function recordExchange(state, first, second, now = Date.now()) {
    state.lastExchanges[pairKey(first, second)] = now;
  }

  function itemRequester(role, state) {
    return role === "nhung" ? nhungId : state.memberId;
  }

  function itemBalance(role, state) {
    return role === "nhung" ? careSummary(state).requesterBalance : state.balance;
  }

  function itemWordCount(value) {
    return (value.trim().match(/\S+/gu) ?? []).length;
  }

  function itemAmount(item) {
    return item.amount ?? itemPrice;
  }

  function sumItemAmounts(items) {
    return items.reduce((total, item) => total + itemAmount(item), 0);
  }

  function itemOverview(role, state = read()) {
    const owner = itemRequester(role, state);
    const entries = state.itemRequests.filter(item => item.owner === owner && item.status !== "cancelled");
    return {
      eligible: Boolean(owner),
      balance: itemBalance(role, state),
      reserved: sumItemAmounts(entries.filter(item => item.status === "open")),
      entries
    };
  }

  function itemTotals(state = read()) {
    const completed = state.itemRequests.filter(item => item.status === "completed" && item.owner && item.donor);
    return {
      completed: completed.length,
      recipients: new Set(completed.map(item => item.owner)).size,
      donors: new Set(completed.map(item => item.donor)).size
    };
  }

  function itemDonorError(state, item, donor, now) {
    if (state.careStage === "held" && pairKey(item.owner, donor) === pairKey(nhungId, duyenId)) {
      return "Hai người đang có một giao dịch giúp việc. Hãy chọn người khác để nhận vật dụng.";
    }
    return exchangeError(state, item.owner, donor, now);
  }

  function itemBoard(state = read(), now = Date.now()) {
    const taken = new Set(state.itemRequests.filter(item => item.status !== "cancelled").map(item => item.offerId));
    const offerEntries = [...state.itemOffers.slice().reverse(), ...sampleItemOffers]
      .filter(offer => !offer.toFund && !taken.has(offer.id));
    const offers = [];
    const expired = [];
    for (const offer of offerEntries) {
      if (offer.expiresAt && offer.expiresAt <= now) expired.push(offer);
      else offers.push(offer);
    }
    return {
      requests: [...state.itemRequests.filter(item => item.status === "open" && !item.donor).slice().reverse(), ...sampleItemRequests],
      offers, expired
    };
  }

  function validItemPhoto(photo) {
    return typeof photo === "string" && photo.length <= itemPhotoLimit && /^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(photo);
  }

  function createItemOffer(role, { title, description, photo, amount, pickupArea, urgent, expiresAt, toFund = false }, now = Date.now()) {
    const state = read();
    const owner = itemRequester(role, state);
    if (!owner) return { ok: false, message: "Hoàn thành hoặc lưu lại hồ sơ trước khi đăng cho vật dụng." };
    const name = title.trim();
    if (!name || name.length > 100 || itemWordCount(description) > itemWordLimit) {
      return { ok: false, message: "Điền tên và mô tả ngắn về vật dụng." };
    }
    if (!validItemPhoto(photo)) return { ok: false, message: "Hãy đính kèm một ảnh thực tế của vật dụng." };
    if (!toFund && (!Number.isInteger(amount) || amount < itemPrice || amount > itemOfferMax)) {
      return { ok: false, message: "Chọn mức từ 100 đến 500 Hạt Lành." };
    }
    const area = pickupArea.trim();
    if (!area || area.length > 120) return { ok: false, message: "Điền khu vực có thể đến nhận vật dụng." };
    if (!toFund && urgent && (!Number.isFinite(expiresAt) || expiresAt <= now || expiresAt > now + itemOfferWindow)) {
      return { ok: false, message: "Chọn hạn nhận trong 7 ngày tới theo giờ TP.HCM." };
    }
    state.itemOffers.push({
      id: "tin-" + (state.itemOffers.length + 1), owner, title: name, description: description.trim(),
      photo, amount: toFund ? 0 : amount, pickupArea: area, expiresAt: !toFund && urgent ? expiresAt : null, toFund
    });
    return save(state);
  }

  function createItem(role, text, offerId = "", now = Date.now()) {
    const state = read();
    const owner = itemRequester(role, state);
    if (!owner) return { ok: false, message: "Hoàn thành hoặc lưu lại hồ sơ trước khi đặt yêu cầu." };
    const board = offerId ? itemBoard(state, now) : null;
    const offer = board?.offers.find(item => item.id === offerId);
    if (offerId && !offer) {
      const expired = board.expired.some(item => item.id === offerId);
      return { ok: false, message: expired ? "Tin này đã hết thời hạn nhận." : "Vật dụng này đã có người xin." };
    }
    if (offer) {
      const error = itemDonorError(state, { owner }, offer.owner, now);
      if (error) return { ok: false, message: error };
    }
    const description = offer?.title ?? text.trim();
    const words = itemWordCount(description);
    if (!words || words > itemWordLimit) return { ok: false, message: "Mô tả vật dụng bằng tối đa " + itemWordLimit + " chữ." };
    const amount = offer ? itemAmount(offer) : itemPrice;
    if (itemBalance(role, state) < amount) return { ok: false, message: "Bạn cần ít nhất " + amount + " Hạt Lành khả dụng cho yêu cầu này." };
    const id = state.itemRequests.length + 1;
    state.itemRequests.push({
      id, owner, description, status: "open", donor: offer?.owner ?? "", offerId, amount,
      pickupArea: offer?.pickupArea, expiresAt: offer?.expiresAt
    });
    if (role !== "nhung") state.balance -= amount;
    return save(state, amount);
  }

  function chooseItemDonor(role, id, donor, now = Date.now()) {
    const state = read();
    const item = state.itemRequests.find(item => item.id === id && item.owner === itemRequester(role, state));
    if (!item || item.status !== "open") return { ok: false, message: "Yêu cầu này không còn mở." };
    if (item.offerId) return { ok: false, message: "Yêu cầu đã gắn với tin cho này." };
    if (!members.some(member => member.id === donor)) return { ok: false, message: "Chọn một người cho vật dụng." };
    const error = itemDonorError(state, item, donor, now);
    if (error) return { ok: false, message: error };
    item.donor = donor;
    return save(state);
  }

  function finishItem(role, id, now = Date.now()) {
    const state = read();
    const item = state.itemRequests.find(item => item.id === id && item.owner === itemRequester(role, state));
    if (!item || item.status !== "open" || !item.donor) return { ok: false, message: "Yêu cầu chưa có người nhận cho hoặc đã kết thúc." };
    const error = itemDonorError(state, item, item.donor, now);
    if (error) return { ok: false, message: error };
    item.status = "completed";
    recordExchange(state, item.owner, item.donor, now);
    const amount = itemAmount(item);
    if (item.donor === state.memberId) state.balance += amount;
    return save(state, amount);
  }

  function cancelItem(role, id) {
    const state = read();
    const item = state.itemRequests.find(item => item.id === id && item.owner === itemRequester(role, state));
    if (!item || item.status !== "open") return { ok: false, message: "Yêu cầu này không còn mở." };
    item.status = "cancelled";
    const amount = itemAmount(item);
    if (role !== "nhung") state.balance += amount;
    return save(state, amount);
  }

  function receivedFromItems(state, memberId) {
    return sumItemAmounts(state.itemRequests.filter(item => item.donor === memberId && item.status === "completed"));
  }

  function newMemberId(state) {
    const used = new Set([state.memberId, ...state.referrals.map(member => member.id)]);
    let serial = Math.floor(Math.random() * 900000);
    while (used.has(String(100000 + serial))) serial = (serial + 1) % 900000;
    return String(100000 + serial);
  }

  function recordProfile(hasOwnPhoto = false, contact = null, plan = "standard") {
    const state = read();
    if (plan === "vip" && !vipStatus(state).active) {
      return { ok: false, message: "Gói VIP chưa được kích hoạt hoặc đã hết hạn." };
    }
    const amount = state.welcome ? 0 : welcomeReward;
    state.welcome ||= amount;
    state.memberId ||= newMemberId(state);
    state.memberPlan = plan;
    if (contact) state.memberContact = contact;
    const photoBonus = hasOwnPhoto && !state.claims["own-photo"] ? 50 : 0;
    if (photoBonus) state.claims["own-photo"] = true;
    state.balance += amount + photoBonus;
    return { ...save(state, amount), photoBonus, memberId: state.memberId };
  }

  function vipStatus(state = read(), now = Date.now()) {
    const expiresAt = state.vipExpiresAt;
    const active = Boolean(state.memberId) && expiresAt > now;
    return { active, expiresAt, days: active ? Math.ceil((expiresAt - now) / dayInMilliseconds) : 0 };
  }

  function fundOverview(state = read(), now = Date.now()) {
    const redemptions = state.fundRedemptions;
    const rewards = fundRewards.map(reward => ({
      ...reward,
      remaining: reward.stock == null ? null : Math.max(0,
        reward.stock - redemptions.filter(entry => entry.rewardId === reward.id).length)
    }));
    return {
      balance: state.balance,
      vip: vipStatus(state, now),
      rewards,
      donations: state.itemOffers.filter(offer => offer.toFund && offer.owner === state.memberId),
      redemptions: redemptions.filter(entry => entry.owner === state.memberId)
    };
  }

  function redeemFundReward(id) {
    const state = read();
    const fund = fundOverview(state);
    if (!fund.vip.active) return { ok: false, message: "Cần VIP còn hạn để đổi quà." };
    const reward = fund.rewards.find(entry => entry.id === id);
    if (!reward || reward.remaining === 0) return { ok: false, message: "Quà này đã hết lượt đổi." };
    if (state.balance < reward.amount) return { ok: false, message: "Ví chưa đủ Hạt Lành để đổi quà này." };
    state.balance -= reward.amount;
    state.fundRedemptions.push({
      owner: state.memberId, rewardId: reward.id, title: reward.title, amount: reward.amount, redeemedAt: Date.now()
    });
    return save(state, reward.amount);
  }

  function activateDemoVip(packageId, now = Date.now()) {
    const state = read();
    if (!completedMember(state, now)) {
      return { ok: false, message: "Hoàn thành và lưu hồ sơ trước khi thử VIP." };
    }
    if (!Object.hasOwn(vipMonths, packageId)) return { ok: false, message: "Chọn một gói VIP." };
    if (vipStatus(state, now).active) return { ok: false, message: "Gói VIP của anh/chị đang còn hạn." };
    const local = new Date(now + saigonOffset);
    const day = local.getUTCDate();
    local.setUTCDate(1);
    local.setUTCMonth(local.getUTCMonth() + vipMonths[packageId]);
    const lastDay = new Date(Date.UTC(local.getUTCFullYear(), local.getUTCMonth() + 1, 0)).getUTCDate();
    local.setUTCDate(Math.min(day, lastDay));
    state.vipExpiresAt = local.getTime() - saigonOffset;
    return save(state);
  }

  function dailyReward(state = read(), now = Date.now()) {
    const latestLegacyCheckIn = Object.keys(state.claims)
      .filter(key => /^check-in:\d{4}-\d\d-\d\d$/.test(key) && state.claims[key]).sort().at(-1);
    const start = state.lastDailyClaim ?? (latestLegacyCheckIn
      ? Date.parse(latestLegacyCheckIn.slice(9) + "T00:00:00+07:00") : null);
    const nextAt = Number.isFinite(start) ? start + dayInMilliseconds : 0;
    const amount = vipStatus(state, now).active ? 20 : 10;
    return { amount, nextAt, ready: Boolean(state.welcome) && now >= nextAt };
  }

  function claimDaily(now = Date.now()) {
    const state = read();
    const daily = dailyReward(state, now);
    if (!daily.ready) return { ok: false, message: "Chưa tới lượt nhận Hạt Lành tiếp theo." };
    state.lastDailyClaim = now;
    state.balance += daily.amount;
    return save(state, daily.amount);
  }

  function matchAllowance(state = read(), now = Date.now()) {
    const day = Math.floor((now + saigonOffset) / dayInMilliseconds);
    const record = state.matchSearches[state.memberId];
    const limit = vipStatus(state, now).active ? 5 : 1;
    const used = record?.day === day ? (record.used ?? 1) : 0;
    const remaining = Math.max(0, limit - used);
    return { day, used, remaining, cost: remaining ? 0 : matchPrice, balance: state.balance };
  }

  function completedMember(state = read(), now = Date.now()) {
    const info = window.VillageProfile;
    const profile = info?.readPublic()[state.memberPlan];
    const plan = vipStatus(state, now).active ? "vip" : "standard";
    return Boolean(state.memberId && state.welcome && profile?.memberId === state.memberId &&
      info.isCompleteSnapshot(profile, window.VillageTags, plan));
  }

  function chargeMatchSearch(memberId, now = Date.now(), displayedCost = matchPrice) {
    const state = read();
    if (memberId !== state.memberId || !completedMember(state, now)) {
      return { ok: false, message: "Hãy hoàn thành và lưu hồ sơ trước khi tìm bạn." };
    }
    const { day, used, cost, balance } = matchAllowance(state, now);
    if (cost > displayedCost) {
      return { ok: false, message: "Lượt miễn phí đã được dùng. Bấm lại nếu anh/chị muốn tìm với 10 Hạt Lành." };
    }
    if (balance < cost) return { ok: false, message: "Ví cần ít nhất 10 Hạt Lành cho lượt tiếp theo." };
    state.balance -= cost;
    state.matchSearches[memberId] = { day, used: used + 1 };
    return save(state, cost);
  }

  function referralReward(position) {
    if (position >= 50) return 10;
    return position >= 11 ? 50 : 100;
  }

  function referralInfo(state = read()) {
    const count = state.referrals.length;
    return {
      memberId: state.memberId,
      plan: state.memberPlan,
      count,
      total: state.referrals.reduce((sum, entry) => sum + entry.reward, 0),
      nextReward: referralReward(count + 1)
    };
  }

  function recordReferral(code, contact, profile) {
    const state = read();
    if (!state.memberId || code !== state.memberId || !state.memberContact) {
      return { ok: false, message: "Mã giới thiệu chưa có hồ sơ hợp lệ trên trình duyệt này." };
    }
    if (!contact.email || !contact.phone) return { ok: false, message: "Cần email và số Zalo hợp lệ." };
    const matches = entry => entry.email === contact.email || entry.phone === contact.phone;
    if (matches(state.memberContact)) return { ok: false, message: "Không thể dùng email hoặc số Zalo của người giới thiệu." };
    if (state.referrals.some(matches)) return { ok: false, message: "Email hoặc số Zalo này đã được tính lượt giới thiệu." };

    const reward = referralReward(state.referrals.length + 1);
    const id = newMemberId(state);
    state.referrals.push({ id, ...contact, reward, welcome: welcomeReward, profile: { ...profile, memberId: id } });
    state.balance += reward;
    return { ...save(state, reward), memberId: id, welcome: welcomeReward };
  }

  function referredProfile(id) {
    return read().referrals.find(member => member.id === id)?.profile ?? null;
  }

  function acceptHelp(id) {
    if (id === careDemo.job) return acceptCare();
    const job = helpRequests.flatMap(group => group.jobs).find(job => job.id === id);
    if (!job) return { ok: false, message: "Việc này không có trong danh sách." };
    if (job.helperId) return { ok: false, message: "Việc này đang có người giúp." };
    const state = read();
    if (state.accepted[id]) return { ok: true };
    state.accepted[id] = true;
    return save(state);
  }

  function careSummary(state = read()) {
    const settled = state.careStage === "settled";
    const held = state.careStage === "held" ? careDemo.amount : 0;
    const released = settled ? careDemo.amount : 0;
    const requesterEarned = welcomeReward + careDemo.consultations.reduce((total, entry) => total + entry.amount, 0);
    const itemSpent = sumItemAmounts(state.itemRequests.filter(item => item.owner === nhungId && item.status !== "cancelled"));
    return {
      stage: state.careStage,
      welcome: welcomeReward,
      requesterEarned,
      requesterBalance: requesterEarned - held - released - itemSpent + receivedFromItems(state, nhungId),
      helperBalance: welcomeReward + careDemo.previousEarned + released + receivedFromItems(state, duyenId),
      helperHelps: careDemo.previousHelps + Number(settled),
      held,
      completions: settled ? { requester: true, helper: true } : state.careCompletions,
      ratings: state.careRatings,
      receiptNumber: settled ? state.careReceiptNumber || 1 : 0
    };
  }

  function acceptCare() {
    const state = read();
    if (state.careStage !== "open") return { ok: true };
    const error = exchangeError(state, nhungId, duyenId);
    if (error) return { ok: false, message: error };
    state.careStage = "accepted";
    return save(state);
  }

  function reserveCare() {
    const state = read();
    if (state.careStage === "held" || state.careStage === "settled") return { ok: true };
    if (state.careStage !== "accepted") return { ok: false, message: "Bích Duyên cần nhận giúp trước khi Nhung gửi Hạt." };
    const error = exchangeError(state, nhungId, duyenId);
    if (error) return { ok: false, message: error };
    if (careSummary(state).requesterBalance < careDemo.amount) return { ok: false, message: "Ví Hạt Lành của Nhung không đủ số dư." };
    state.careStage = "held";
    return save(state);
  }

  function completeCare(role, stars) {
    if (!["requester", "helper"].includes(role)) return { ok: false, message: "Vai trò không hợp lệ." };
    if (stars !== null && (!Number.isInteger(stars) || stars < 1 || stars > 5)) {
      return { ok: false, message: "Chọn từ 1 đến 5 sao hoặc bỏ qua đánh giá." };
    }
    const state = read();
    if (state.careStage === "settled") return { ok: true };
    if (state.careStage !== "held") return { ok: false, message: "Hạt Lành cần được gửi vào Quỹ Làng trước." };
    if (state.careCompletions[role]) return { ok: true };
    const error = exchangeError(state, nhungId, duyenId);
    if (error) return { ok: false, message: error };

    state.careCompletions[role] = true;
    if (stars !== null) state.careRatings[role] = stars;
    if (state.careCompletions.requester && state.careCompletions.helper) {
      state.successfulHelps += 1;
      state.careReceiptNumber = state.successfulHelps;
      state.careStage = "settled";
      recordExchange(state, nhungId, duyenId);
    }
    return save(state);
  }

  function leaderboard(state = read()) {
    const care = careSummary(state);
    return members.map(member => {
      if (member.name === careDemo.helper) {
        return { ...member, helps: care.helperHelps, seeds: care.helperBalance };
      }
      const previousTransfer = state.transfers[previousTransferIds.get(member.id)] ?? 0;
      return {
        ...member,
        helps: member.helps + Number(previousTransfer > 0),
        seeds: member.seeds + receivedFromItems(state, member.id) + previousTransfer
      };
    }).sort((first, second) => second.seeds - first.seeds || second.helps - first.helps);
  }

  window.VillageSeeds = {
    read, recordProfile, dailyReward, claimDaily, referralReward, referralInfo, recordReferral, referredProfile,
    matchAllowance, chargeMatchSearch, matchPrice, completedMember, vipStatus, activateDemoVip, fundOverview, redeemFundReward,
    leaderboard, helpRequests, acceptHelp, activeHelpers, activeHelp,
    careDemo, careSummary, acceptCare, reserveCare, completeCare,
    itemPrice, itemWordLimit, itemWordCount, itemOverview, itemTotals, createItem, chooseItemDonor, finishItem, cancelItem,
    itemBoard, createItemOffer, validItemPhoto, itemAmount, itemOfferMax, itemOfferWindow,
    itemDonors: members.map(({ id, name, area }) => ({ id, name, area }))
  };
})();
