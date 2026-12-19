(function () {
  "use strict";

  const wallet = window.VillageSeeds;
  const catalog = window.VillageTags;
  const profileInfo = window.VillageProfile;
  const { profiles, additionalMembers } = window.VillageDemoProfiles;
  const weights = { values: 30, goals: 25, lifestyle: 20, personality: 15, interests: 10 };
  const entertainmentGroups = ["films", "music"];
  const scoreGroup = tag => entertainmentGroups.includes(tag.group) ? "interests" : tag.group;
  const day = 86_400_000;
  const week = 7 * day;
  const hour = 3_600_000;
  const saigonOffset = 7 * hour;
  const topThreshold = 50;
  const superThreshold = 80;
  const snapshotKey = "langthanhxuan.demo.weekly-matches.v10";
  const initialPairs = 5;
  const goalIds = new Set(catalog.tags.filter(tag => tag.group === "goals").map(tag => tag.id));
  const maxAgeGap = 10;
  const sampleAreas = {
    "quoc-dung": "Xã Nhà Bè",
    "minh-an": "Quận 7", "minh-anh": "Quận 7", "hoang-nam": "Bình Thạnh"
  };
  const sampleDetails = {
    "thinh-dao": { gender: "Nam", age: 44 },
    "hong-nhung": { gender: "Nữ", age: 42 },
    "bich-duyen": { gender: "Nữ", age: 49 },
    "quoc-dung": { gender: "Nam", age: 45 },
    "ngoc-mai": { gender: "Nữ", age: 38 },
    "thanh-tam": { gender: "Nữ", age: 36 },
    "minh-an": { gender: "Nam", age: 34 },
    "minh-anh": { gender: "Nữ", age: 41 },
    "hoang-nam": { gender: "Nam", age: 48 },
    "thu-ha": { gender: "Nữ", age: 51 }
  };
  const sampleWards = {
    "hong-nhung": "Phường Chánh Hưng", "bich-duyen": "Phường Chánh Hưng", "thu-ha": "Phường Chánh Hưng",
    "ngoc-mai": "Phường Tân Hưng", "thanh-tam": "Phường Bình Thạnh",
    "minh-an": "Phường Tân Hưng", "minh-anh": "Phường Tân Hưng",
    "gia-huy": "Phường An Khánh", "anh-khoa": "Phường Cát Lái", "an-nhien": "Phường An Khánh",
    "duc-minh": "Phường Phước Long", "ngoc-tram": "Phường Tăng Nhơn Phú", "tu-van": "Phường Phước Long"
  };
  const dateFormat = new Intl.DateTimeFormat("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", dateStyle: "short" });
  const percent = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 1 });
  const get = id => document.getElementById(id);
  let refreshTimer;
  let displayedCost = 0;

  function memberData(state = wallet.read()) {
    const sample = [
      ...wallet.helpRequests.map(({ id, member, area }) => ({ id, name: member, area })),
      ...Object.entries(wallet.activeHelpers).map(([id, { name }]) => ({ id, name })),
      ...wallet.leaderboard(state),
      { id: "minh-an", name: "Minh An" },
      ...additionalMembers
    ].map(({ id, name, area, gender, age, profile }) => ({
      id, name, gender: gender ?? sampleDetails[id]?.gender, age: age ?? sampleDetails[id]?.age,
      area: area ?? sampleAreas[id], tags: profiles[id],
      ward: sampleWards[id] ?? window.VillageAreas?.getArea(area ?? sampleAreas[id] ?? ""),
      url: profile ?? "./thanh-vien.html?tv=" + id
    }));
    const published = profileInfo.readPublic()[state.memberPlan];
    const own = state.welcome && published?.memberId && published.memberId === state.memberId ? published : null;
    const localMember = (profile, query) => ({
      id: profile.memberId, name: profile.name, gender: profile.gender, age: profile.age, area: profile.residenceArea,
      ward: window.VillageAreas?.getArea(profile.residenceArea ?? ""),
      url: "./thanh-vien.html?" + query + "=" + encodeURIComponent(profile.memberId),
      tags: catalog.getPublicTags(profile.tags, query === "gioi-thieu" && wallet.vipStatus(state).active ? "vip" : "standard")
    });
    const invitees = state.referrals.filter(({ profile }) => profile?.memberId &&
      profileInfo.isCompleteSnapshot(profile, catalog)).map(({ profile }) => localMember(profile, "moi"));
    const savedMember = own ? localMember(own, "gioi-thieu") : null;
    const current = savedMember && wallet.completedMember(state) ? savedMember : null;
    return {
      current,
      hasPublishedProfile: Boolean(savedMember),
      eligible: [...sample, ...invitees, ...(current ? [current] : [])],
      searchHistoryMembers: [...sample, ...(savedMember ? [savedMember] : [])]
    };
  }

  function score(first, second) {
    let weightedMatch = 0;
    let totalWeight = 0;
    const optionalGroups = new Set(entertainmentGroups.filter(group =>
      [first, second].every(member => member.tags.some(tag => tag.group === group))));
    const idsInGroup = (tags, group) => new Set(tags.filter(tag =>
      scoreGroup(tag) === group && (tag.group === group || optionalGroups.has(tag.group))).map(tag => tag.id));
    for (const [group, weight] of Object.entries(weights)) {
      const a = idsInGroup(first.tags, group);
      const b = idsInGroup(second.tags, group);
      if (!a.size && !b.size) continue;
      const shared = [...a].filter(label => b.has(label)).length;
      weightedMatch += weight * (2 * shared) / (a.size + b.size);
      totalWeight += weight;
    }
    return totalWeight ? Math.round(1000 * weightedMatch / totalWeight) / 10 : 0;
  }

  function groupDateMatches(state, { goal, ageGap }) {
    const { current, eligible } = memberData(state);
    if (!current || !wallet.vipStatus(state).active || !["Nam", "Nữ"].includes(current.gender)) return null;
    const otherGender = current.gender === "Nam" ? "Nữ" : "Nam";
    const matches = eligible.filter(other => other.id !== current.id && other.gender === otherGender &&
      Math.abs(current.age - other.age) <= ageGap && (!goal || other.tags.some(tag => tag.id === goal)) &&
      score(current, other) > topThreshold);
    return {
      city: new Set(matches.map(other => other.id)).size,
      nearby: new Set(matches.filter(other => window.VillageNearby.isNearby(
        current.ward ?? current.area, other.ward ?? other.area)).map(other => other.id)).size
    };
  }

  window.VillageMatching = { groupDateMatches };

  function sameArea(first, second) {
    return Boolean(first.area && second.area && catalog.normalize(first.area) === catalog.normalize(second.area));
  }

  function compare(first, second) {
    return second.score - first.score || Number(second.nearby) - Number(first.nearby);
  }

  function findPairs(members) {
    return members.flatMap((first, index) => members.slice(index + 1).map(second => ({
      first, second, score: score(first, second), nearby: sameArea(first, second)
    }))).filter(pair => pair.score > topThreshold).sort(compare);
  }

  function latestSaturday(now) {
    const local = new Date(now + saigonOffset);
    const daysSinceSaturday = (local.getUTCDay() + 1) % 7;
    local.setUTCDate(local.getUTCDate() - daysSinceSaturday);
    local.setUTCHours(8, 0, 0, 0);
    const schedule = local.getTime() - saigonOffset;
    return schedule > now ? schedule - week : schedule;
  }

  function weeklyMatches(members, now = Date.now()) {
    const at = latestSaturday(now);
    try {
      const previous = JSON.parse(localStorage.getItem(snapshotKey));
      if (previous?.at === at && Array.isArray(previous.top) && Array.isArray(previous.special)) return previous;
    } catch {
      // Vẫn tính được bảng tuần khi trình duyệt khóa bộ nhớ cục bộ.
    }
    const summary = ({ id, name, url, area }) => ({ id, name, url, area });
    const pairs = findPairs(members).map(pair => ({
      ...pair, first: summary(pair.first), second: summary(pair.second)
    }));
    const taken = new Set();
    const distinctPairs = [];
    for (const pair of pairs) {
      if (taken.has(pair.first.id) || taken.has(pair.second.id)) continue;
      distinctPairs.push(pair);
      taken.add(pair.first.id);
      taken.add(pair.second.id);
    }
    const snapshot = {
      at, top: distinctPairs.slice(0, 10), special: distinctPairs.filter(pair => pair.score > superThreshold)
    };
    try {
      localStorage.setItem(snapshotKey, JSON.stringify(snapshot));
    } catch {
      // Bảng hiện tại vẫn có thể hiển thị.
    }
    return snapshot;
  }

  function element(tag, label, className) {
    const item = document.createElement(tag);
    if (label) item.textContent = label;
    if (className) item.className = className;
    return item;
  }

  function profileLink(member) {
    const link = element("a", member.name, "text-link");
    link.href = member.url;
    return link;
  }

  function scoreLabel(value) {
    return percent.format(value) + "%";
  }

  function renderPairs(list, pairs, emptyText) {
    list.replaceChildren(...pairs.map(pair => {
      const item = element("li", "", "match-row");
      const names = element("div");
      names.append(profileLink(pair.first), " và ", profileLink(pair.second));
      if (pair.nearby) names.append(element("small", "Cùng khu vực · " + pair.first.area));
      item.append(names, element("strong", scoreLabel(pair.score), "match-score"));
      return item;
    }));
    if (emptyText) get(list.id + "-empty").textContent = pairs.length ? "" : emptyText;
  }

  function renderNotice(member, weekly) {
    const notice = get("match-notice");
    if (!notice) return;
    const involves = pair => pair.first.id === member?.id || pair.second.id === member?.id;
    const messages = [];
    const add = (pairs, board) => {
      for (const pair of pairs.filter(involves)) {
        const other = pair.first.id === member.id ? pair.second : pair.first;
        const line = element("li");
        line.append(board + " · " + scoreLabel(pair.score) + " với ", profileLink(other));
        messages.push(line);
      }
    };
    add(weekly.special, "Siêu Hợp");
    add(weekly.top.filter(pair => pair.score <= superThreshold), "Top 10 tuần");
    get("match-notice-list").replaceChildren(...messages);
    notice.hidden = !messages.length;
  }

  function breakdown(id, entries) {
    get(id).replaceChildren(...Array.from(entries, ([label, count]) => {
      const row = element("li", "", "match-stat-row");
      row.append(element("span", label), element("strong", String(count)));
      return row;
    }));
  }

  function renderStats(members, searches) {
    const genders = new Map([["Nam", 0], ["Nữ", 0]]);
    const ages = new Map([["30–39 tuổi", 0], ["40–49 tuổi", 0], ["50–60 tuổi", 0]]);
    const occupations = new Map();
    const people = members.filter(({ id }) => Object.hasOwn(searches, id));
    const increment = (group, label) => group.set(label, (group.get(label) ?? 0) + 1);

    for (const { gender, age, tags } of people) {
      increment(genders, gender || "Chưa cung cấp");
      const ageGroup = Number.isInteger(age) && age >= 30 && age <= 60
        ? (age < 40 ? "30–39 tuổi" : age < 50 ? "40–49 tuổi" : "50–60 tuổi") : "Chưa có thông tin";
      increment(ages, ageGroup);
      const work = new Set(tags.filter(tag => tag.group === "work").map(tag => tag.label));
      if (!work.size) work.add("Chưa có thông tin");
      for (const label of work) increment(occupations, label);
    }

    get("match-user-total").textContent = String(people.length);
    breakdown("match-gender-stats", genders);
    breakdown("match-age-stats", ages);
    const jobs = [...occupations].sort(([first, a], [second, b]) => b - a || first.localeCompare(second, "vi"));
    breakdown("match-work-stats", jobs);
    get("match-stats-empty").hidden = people.length > 0;
    get("match-work-empty").hidden = jobs.length > 0;
  }

  const findButton = get("find-friends");
  const form = get("match-filters");
  const weeklyList = get("weekly-top");
  if (!findButton && !weeklyList) return;
  const primaryGoal = get("match-primary-goal");
  const extraGoals = get("match-secondary-goals");
  const ageDirection = get("match-age-direction");
  const ageGap = get("match-age-gap");

  function ageRange(age) {
    const gap = ageGap.value === "" ? maxAgeGap : ageGap.valueAsNumber;
    if (!Number.isInteger(gap) || gap < 0 || gap > maxAgeGap) return null;
    const lower = ageDirection.value === "older" ? age : age - gap;
    const upper = ageDirection.value === "younger" ? age : age + gap;
    return { min: Math.max(30, lower), max: Math.min(60, upper) };
  }

  function syncFilters(member) {
    for (const input of extraGoals.querySelectorAll("input")) {
      input.disabled = input.value === primaryGoal.value;
      if (input.disabled) input.checked = false;
    }
    const range = ageRange(member.age);
    get("match-age-preview").textContent = range
      ? "Tìm trong khoảng " + range.min + "–" + range.max + " tuổi. Để trống dùng chênh lệch tối đa 10 tuổi."
      : "Nhập số nguyên từ 0 đến 10 tuổi.";
    return Boolean(range && goalIds.has(primaryGoal.value));
  }

  function render() {
    const state = wallet.read();
    const data = memberData(state);
    const member = data.current;
    const now = Date.now();
    const weekly = weeklyMatches(data.eligible, now);
    renderNotice(member, weekly);
    if (weeklyList) {
      get("weekly-date").textContent = "Tuần từ " + dateFormat.format(weekly.at) + " · Cập nhật lúc 8:00 sáng thứ Bảy.";
      renderPairs(weeklyList, weekly.top.slice(0, initialPairs), "Tuần này chưa có cặp nào cùng quan điểm trên " + topThreshold + "%.");
      const rest = weekly.top.slice(initialPairs);
      renderPairs(get("weekly-top-rest"), rest);
      get("weekly-top-more").hidden = !rest.length;
      renderPairs(get("weekly-special"), weekly.special, "Tuần này chưa có cặp nào cùng quan điểm trên " + superThreshold + "%.");
      renderStats(data.searchHistoryMembers, state.matchSearches);
    }
    if (findButton) {
      get("match-locked").hidden = Boolean(member);
      form.hidden = !member;
      findButton.disabled = true;
      if (member) {
        get("match-name").textContent = "Tìm bằng hồ sơ của " + member.name;
        const { cost, balance, remaining } = wallet.matchAllowance(state, now);
        displayedCost = cost;
        findButton.textContent = cost ? "Tìm bạn · " + cost + " Hạt Lành" : "Tìm bạn miễn phí";
        findButton.disabled = !syncFilters(member) || balance < cost;
        get("match-balance").textContent = "Ví của bạn · " + balance + " Hạt Lành";
        get("match-allowance").textContent = balance < cost ? "Ví cần ít nhất 10 Hạt Lành để tìm tiếp."
          : cost ? "Đã dùng lượt miễn phí hôm nay. Lượt tiếp theo tốn 10 Hạt Lành."
            : "Còn " + remaining + " lượt tìm miễn phí hôm nay.";
      } else {
        get("match-locked-note").textContent = data.hasPublishedProfile
          ? "Chọn đủ 30 thẻ, xác nhận đang sống và làm việc tại TP.HCM rồi lưu lại hồ sơ."
          : "Hoàn thành và lưu hồ sơ để chọn tiêu chí tìm bạn.";
        const profileLink = get("match-locked-link");
        profileLink.href = "./ho-so.html#dang-ky";
        profileLink.textContent = data.hasPublishedProfile ? "Cập nhật hồ sơ" : "Hoàn thành hồ sơ";
        get("result-section").hidden = true;
      }
    }
    clearTimeout(refreshTimer);
    const midnight = (Math.floor((now + saigonOffset) / day) + 1) * day - saigonOffset;
    const vip = wallet.vipStatus(state, now);
    const nextRefresh = findButton ? Math.min(midnight, weekly.at + week, vip.active ? vip.expiresAt : Infinity) : weekly.at + week;
    refreshTimer = setTimeout(render, Math.max(1, nextRefresh - now));
  }

  function search(maxCost) {
    const data = memberData();
    const member = data.current;
    if (!member || !syncFilters(member) || !form.checkValidity()) {
      render();
      return;
    }
    const { min, max } = ageRange(member.age);
    const gender = get("match-gender").value;
    const distance = form.elements.namedItem("match-distance").value;
    const primary = catalog.byId.get(primaryGoal.value).label;
    const extra = new Set([...extraGoals.querySelectorAll("input:checked")].map(input => catalog.byId.get(input.value).label));
    const fitsDistance = other => {
      if (distance === "ward") return Boolean(member.ward && other.ward === member.ward);
      if (distance === "nearby") return window.VillageNearby.isNearby(member.ward ?? member.area, other.ward ?? other.area);
      return true;
    };
    const fits = other => other.id !== member.id && other.age >= min && other.age <= max &&
      (!gender || other.gender === gender) && fitsDistance(other) &&
      other.tags.some(tag => tag.group === "goals" && tag.label === primary);
    const results = data.eligible.filter(fits).map(other => ({
      other, score: score(member, other), nearby: sameArea(member, other),
      extraMatches: other.tags.filter(tag => tag.group === "goals" && extra.has(tag.label)).length,
      shared: member.tags.filter(tag => Object.hasOwn(weights, scoreGroup(tag)) &&
        other.tags.some(equivalent => tag.group === equivalent.group && tag.label === equivalent.label))
    })).sort((first, second) => second.extraMatches - first.extraMatches || compare(first, second)).slice(0, 10);
    if (!results.length) {
      get("match-results").replaceChildren();
      get("match-results-empty").textContent = "Chưa có hồ sơ phù hợp với các tiêu chí đã chọn.";
      get("result-section").hidden = false;
      get("match-status").textContent = "Lượt này không tính vào hạn mức và không trừ Hạt Lành.";
      render();
      return;
    }
    const operation = wallet.chargeMatchSearch(member.id, Date.now(), maxCost);
    get("match-status").textContent = operation.ok
      ? (operation.amount ? "Đã dùng " + operation.amount + " Hạt Lành." : "Đã dùng lượt miễn phí hôm nay.")
      : operation.message;
    if (operation.ok) {
      const list = get("match-results");
      list.replaceChildren(...results.map(result => {
        const item = element("li", "", "match-row");
        const details = element("div");
        details.append(profileLink(result.other));
        const { age, ward, area } = result.other;
        details.append(element("small", [age + " tuổi", ward ?? area].filter(Boolean).join(" · ")));
        if (result.shared.length) details.append(element("small", result.shared.slice(0, 4).map(catalog.displayLabel).join(" · ")));
        item.append(details, element("strong", scoreLabel(result.score), "match-score"));
        return item;
      }));
      get("result-section").hidden = false;
      get("match-results-empty").textContent = "";
    }
    render();
  }

  if (findButton) {
    for (const id of goalIds) {
      const { label } = catalog.byId.get(id);
      const option = element("option", label);
      option.value = id;
      primaryGoal.append(option);
      const checkbox = element("input");
      checkbox.type = "checkbox";
      checkbox.value = id;
      const control = element("label");
      control.append(checkbox, element("span", label));
      extraGoals.append(control);
    }
    form.addEventListener("input", () => {
      get("result-section").hidden = true;
      get("match-status").textContent = "";
      render();
    });
    form.addEventListener("submit", async event => {
      event.preventDefault();
      const maxCost = displayedCost;
      findButton.disabled = true;
      try {
        if (navigator.locks) await navigator.locks.request("langthanhxuan.match-search", () => search(maxCost));
        else search(maxCost);
      } catch {
        get("match-status").textContent = "Chưa thể tìm bạn. Vui lòng thử lại.";
        render();
      }
    });
  }
  window.addEventListener("storage", event => {
    if (event.key !== snapshotKey) render();
  });
  window.addEventListener("pageshow", render);
  window.addEventListener("village-vip-change", render);
  render();
})();
