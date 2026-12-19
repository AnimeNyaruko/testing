(function () {
  "use strict";

  const wallet = window.VillageSeeds;
  const get = id => document.getElementById(id);
  const number = new Intl.NumberFormat("vi-VN");
  const localTime = new Intl.DateTimeFormat("vi-VN", {
    timeZone: "Asia/Ho_Chi_Minh", dateStyle: "short", timeStyle: "short"
  });
  let visibleCareStage;
  let dailyTimer;

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    node.textContent = text ?? "";
    return node;
  }

  function avatar(member) {
    const node = element("span", "member-avatar " + member.color, member.initials);
    node.setAttribute("aria-hidden", "true");
    return node;
  }

  function renderWallet(state) {
    get("balance").textContent = number.format(state.balance);
    get("welcome-info").textContent = state.welcome
      ? "Bạn đã nhận " + number.format(state.welcome) + " Hạt chào làng khi hoàn thiện hồ sơ."
      : "Hoàn thiện hồ sơ lần đầu để nhận 100 Hạt.";
    renderDaily(state);
    renderReferral(state);
  }

  function renderDaily(state) {
    const now = Date.now();
    const daily = wallet.dailyReward(state, now);
    const vip = wallet.vipStatus(state, now);
    const button = get("daily-reward");
    button.disabled = !daily.ready;
    button.textContent = "Nhận " + daily.amount + " Hạt Lành";
    get("wallet-vip-status").hidden = !vip.active;
    get("wallet-vip-status").textContent = vip.active ? "VIP còn " + vip.days + " ngày" : "";
    get("daily-status").textContent = daily.ready
      ? "Đã sẵn sàng nhận. Hạt không cộng dồn."
      : state.welcome ? "Nhận tiếp từ " + localTime.format(daily.nextAt) + ". Hạt không cộng dồn."
        : "Hoàn thiện hồ sơ để bắt đầu. Hạt không cộng dồn.";
    clearTimeout(dailyTimer);
    const day = 86_400_000;
    const next = Math.min(state.welcome && !daily.ready ? daily.nextAt : Infinity,
      vip.active ? vip.expiresAt - (vip.days - 1) * day : Infinity);
    if (Number.isFinite(next)) {
      dailyTimer = setTimeout(() => renderDaily(wallet.read()), Math.max(1, next - now));
    }
  }

  function renderReferral(state) {
    const invite = wallet.referralInfo(state);
    get("referral-tools").hidden = !invite.memberId;
    get("referral-summary").textContent = invite.memberId
      ? "ID " + invite.memberId + " · " + number.format(invite.count) + " lượt hợp lệ · Đã nhận " +
        number.format(invite.total) + " Hạt. Lượt tiếp theo thưởng " + invite.nextReward + " Hạt."
      : "Hoàn thành hoặc lưu lại hồ sơ để lấy mã giới thiệu.";
    if (invite.memberId) {
      const url = new URL("./thanh-vien.html", location.href);
      url.searchParams.set("gioi-thieu", invite.memberId);
      get("referral-url").value = url.href;
    }
  }

  function renderLeaderboard(state) {
    get("leaderboard").replaceChildren(...wallet.leaderboard(state).map((member, index) => {
      const item = element("li");
      const rank = element("span", "rank-number", String(index + 1).padStart(2, "0"));
      rank.setAttribute("aria-hidden", "true");
      const details = element("div");
      const name = element(member.profile ? "a" : "strong", "member-name", member.name);
      if (member.profile) {
        name.href = member.profile;
        name.setAttribute("aria-label", "Xem hồ sơ " + member.name);
      }
      details.append(name);
      if (member.occupation) details.append(element("span", "member-detail", member.occupation));
      details.append(element("span", "member-detail", member.occupation
        ? "Đã giúp " + member.helps + " người"
        : member.helps + " việc đã hỗ trợ"));
      item.append(rank, avatar(member), details, element("span", "member-seeds", number.format(member.seeds) + " Hạt Lành"));
      return item;
    }));
  }

  function updateWallet() {
    const state = wallet.read();
    renderWallet(state);
    renderLeaderboard(state);
  }

  function makeHelpGroup(group, state) {
    const card = element("article", "panel home-panel help-card");
    const heading = element("div", "help-person");
    const person = element("div");
    const title = element("h3");
    const profile = element("a", "request-profile-link", group.member);
    profile.href = "./thanh-vien.html?" + new URLSearchParams({ tv: group.id });
    title.append(profile);
    person.append(title, element("p", "", group.occupation + " · " + group.area));
    heading.append(avatar(group), person);
    const jobs = element("ul", "help-jobs");

    for (const job of group.jobs) {
      const item = element("li");
      const description = element("div");
      description.append(element("strong", "", job.title));
      if (job.detail) description.append(element("p", "", job.detail));
      const careStage = job.id === wallet.careDemo.job ? wallet.careSummary(state).stage : "";
      const accepted = careStage === "accepted" || (!careStage && state.accepted[job.id]);
      const label = careStage === "settled" ? "Đã hoàn thành" : accepted ? "Xem việc đã nhận" : "Nhận giúp";
      const link = element("a", "help-button", label);
      const params = new URLSearchParams({ tv: group.id, viec: job.id });
      if (job.id === wallet.careDemo.job) params.set("vai", "duyen");
      link.href = "./thanh-vien.html?" + params;
      link.setAttribute("aria-label", link.textContent + " · " + job.title + " · " + group.member);
      item.append(description, link);
      jobs.append(item);
    }
    card.append(heading, jobs);
    return card;
  }

  function render() {
    const state = wallet.read();
    visibleCareStage = wallet.careSummary(state).stage;
    renderWallet(state);
    renderLeaderboard(state);
    const moved = visibleCareStage === "held" || visibleCareStage === "settled";
    const groups = wallet.helpRequests.map(group => ({
      ...group, jobs: group.jobs.filter(job => !job.helperId && (!moved || job.id !== wallet.careDemo.job))
    })).map(group => makeHelpGroup(group, state));
    get("help-requests").replaceChildren(...groups.slice(0, 2));
    get("extra-help-requests").replaceChildren(...groups.slice(2));
  }

  const homeSections = new Map([
    ["#chung-tay", "help"],
    ["#requests-title", "help"],
    ["#dan-lang-giup-nhau", "help"],
    ["#care-community-title", "help"],
    ["#vat-dung-cu", "items"],
    ["#home-items-title", "items"],
    ["#ket-noi", "friends"],
    ["#weekly-title", "friends"],
    ["#thong-ke-tim-ban", "friends"]
  ]);
  const homeBrand = document.querySelector(".site-header .brand");
  const sectionLinks = [...document.querySelectorAll(".site-nav [data-nav]")];

  function highlightHomeSection() {
    const section = homeSections.get(location.hash);
    const activeLink = sectionLinks.find(link => link.dataset.nav === section);
    for (const link of sectionLinks) link.removeAttribute("aria-current");
    homeBrand.removeAttribute("aria-current");
    if (activeLink) activeLink.setAttribute("aria-current", "location");
    else homeBrand.setAttribute("aria-current", "page");
  }

  window.addEventListener("hashchange", highlightHomeSection);
  window.addEventListener("pageshow", event => {
    highlightHomeSection();
    if (event.persisted) render();
  });
  window.addEventListener("storage", () => {
    if (wallet.careSummary().stage !== visibleCareStage) render();
    else updateWallet();
  });
  get("daily-reward").addEventListener("click", () => {
    const result = wallet.claimDaily();
    updateWallet();
    get("wallet-status").textContent = result.ok ? "Đã nhận " + result.amount + " Hạt Lành." : result.message;
  });
  get("copy-referral").addEventListener("click", async () => {
    const field = get("referral-url");
    try {
      await navigator.clipboard.writeText(field.value);
      get("wallet-status").textContent = "Đã sao chép link hồ sơ giới thiệu.";
    } catch {
      field.focus();
      field.select();
      get("wallet-status").textContent = "Link đã được chọn để bạn sao chép.";
    }
  });
  highlightHomeSection();
  render();
})();
