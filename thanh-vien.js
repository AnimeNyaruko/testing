(function () {
  "use strict";

  const wallet = window.VillageSeeds;
  const info = window.VillageProfile;
  const { profiles, additionalMembers, renderTags } = window.VillageDemoProfiles;
  const get = id => document.getElementById(id);
  const url = new URLSearchParams(location.search);
  const memberId = url.get("tv");
  const requester = wallet.helpRequests.find(group => group.id === memberId);
  const helper = wallet.leaderboard().find(member => member.id && member.id === memberId);
  const activeHelper = memberId && Object.hasOwn(wallet.activeHelpers, memberId) ? wallet.activeHelpers[memberId] : null;
  const isMinhAn = memberId === "minh-an";
  const sampleMember = additionalMembers.find(member => member.id === memberId);
  const view = url.get("xem");
  const referralCode = url.get("gioi-thieu") ?? "";
  const guestId = url.get("moi") ?? "";
  const isInvitation = /^\d{6}$/.test(referralCode);
  const isGuest = /^\d{6}$/.test(guestId);
  const invite = wallet.referralInfo();
  const published = info.readPublic();
  const publicProfile = isInvitation ? (invite.memberId === referralCode ? published[invite.plan] : null)
    : isGuest ? wallet.referredProfile(guestId)
      : ["standard", "vip"].includes(view) ? published[view] : null;
  const number = new Intl.NumberFormat("vi-VN");

  function element(tag, text) {
    const node = document.createElement(tag);
    node.textContent = text ?? "";
    return node;
  }

  function showHeader(name, occupation, avatar) {
    get("member-title").textContent = name;
    get("member-avatar").append(info.makeAvatar(document, avatar, "Ảnh đại diện của " + name));
    document.title = name + " · Làng Thanh Xuân";
    if (occupation) {
      get("member-occupation").textContent = occupation;
      get("member-occupation").hidden = false;
    }
  }

  function showLocation(fields) {
    const list = get("member-location");
    for (const [label, value] of fields) {
      const row = element("div");
      row.append(element("dt", label), element("dd", value));
      list.append(row);
    }
    list.hidden = false;
  }

  function showRequester() {
    showHeader(requester.member, requester.occupation, requester.avatar);
    showLocation([["Khu vực", requester.area]]);
    const openJobs = requester.jobs.filter(job => !job.helperId);
    get("member-requests").hidden = !openJobs.length;
    if (requester.member === wallet.careDemo.requester) {
      window.VillageCare.mount(get("member-care"), "requester");
    }

    for (const job of openJobs) {
      const row = element("li");
      row.classList.toggle("selected-job", job.id === url.get("viec"));
      const text = element("div");
      text.append(element("strong", job.title));
      if (job.detail) text.append(element("p", job.detail));
      if (job.id === wallet.careDemo.job) {
        const amount = element("p", number.format(wallet.careDemo.amount) + " Hạt Lành / lần");
        text.append(amount);
        row.append(text, window.VillageCare.requestAction());
        get("member-jobs").append(row);
        continue;
      }
      const button = element("button");
      button.type = "button";
      button.className = "help-button";
      function renderAccepted(accepted) {
        button.textContent = accepted ? "Đã nhận giúp" : "Xác nhận giúp";
        button.setAttribute("aria-label", button.textContent + " · " + job.title);
        button.setAttribute("aria-disabled", String(accepted));
      }
      renderAccepted(Boolean(wallet.read().accepted[job.id]));
      button.addEventListener("click", () => {
        if (button.getAttribute("aria-disabled") === "true") return;
        const result = wallet.acceptHelp(job.id);
        get("member-status").textContent = result.ok
          ? "Bạn đã nhận giúp " + requester.member + " việc “" + job.title + "”."
          : result.message;
        if (result.ok) renderAccepted(true);
      });
      row.append(text, button);
      get("member-jobs").append(row);
    }
  }

  function showHelper() {
    showHeader(helper.name, helper.occupation, helper.avatar);
    if (helper.area) showLocation([["Đang sống", helper.area]]);
    const stats = get("member-stats");
    stats.append(element("span", helper.helps + " việc đã hỗ trợ"),
      element("span", number.format(helper.seeds) + " Hạt Lành đã nhận"));
    stats.hidden = false;
    const back = get("profile-return");
    back.href = "./index.html#leaderboard-title";
    back.textContent = "← Về bảng xếp hạng";
  }

  function showPublicPreview() {
    const plan = !isGuest && wallet.vipStatus().active ? "vip" : "standard";
    const tags = window.VillageTags.getPublicTags(publicProfile.tags, plan);
    const profession = tags.filter(tag => tag.group === "work").map(tag => tag.label).join(", ");
    showHeader(publicProfile.name, profession, publicProfile.avatar);
    const fields = [
      ["Tuổi", publicProfile.age + " tuổi"],
      ["Đang sống", publicProfile.residenceArea]
    ];
    if (publicProfile.memberId) fields.push(["ID thành viên", publicProfile.memberId]);
    showLocation(fields);
    renderTags(get("member-tags"), tags);
    const back = get("profile-return");
    if (isInvitation || isGuest) return;
    back.href = "./ho-so.html";
    back.textContent = "← Về chỉnh sửa hồ sơ";
    if (publicProfile.memberId) {
      const share = get("share-profile");
      share.href = "./thanh-vien.html?gioi-thieu=" + publicProfile.memberId;
      share.hidden = false;
    }
  }

  function showInvitation() {
    if (publicProfile) showPublicPreview();
    else get("member-title").textContent = "Lời mời tham gia Làng Thanh Xuân";
    get("invitation-id").textContent = "Mã giới thiệu " + referralCode + ". Bản demo ghi nhận lượt mời trên cùng trình duyệt.";
    get("invitation-join").href = "./ho-so.html?gioi-thieu=" + referralCode;
    get("invitation-panel").hidden = false;
  }

  function showActiveHelp() {
    const entries = wallet.activeHelp.filter(({ job, requester }) =>
      memberId === job.helperId || memberId === requester.id);
    if (!entries.length) return;
    get("active-help-title").textContent = activeHelper ? "Việc đang giúp" : "Việc đang được giúp";
    get("active-help-list").append(...entries.map(entry => window.VillageCare.activeHelpCard(entry, memberId)));
    get("dang-giup").hidden = false;
  }

  if (isInvitation) showInvitation();
  else if (requester) showRequester();
  else if (activeHelper) {
    showHeader(activeHelper.name, activeHelper.occupation, activeHelper.avatar);
    const back = get("profile-return");
    back.href = "./dang-giup-nhau.html";
    back.textContent = "← Dân làng đang giúp nhau điều gì";
  } else if (helper) showHelper();
  else if (isMinhAn) showHeader("Minh An", "Lập trình", "cat");
  else if (sampleMember) {
    const { name, age, gender, area, avatar, groups } = sampleMember;
    showHeader(name, groups.work.join(", "), avatar);
    showLocation([["Tuổi", age + " tuổi"], ["Giới tính", gender], ["Khu vực", area]]);
    const back = get("profile-return");
    back.href = "./tim-ban.html";
    back.textContent = "← Về trang tìm bạn";
  } else if (publicProfile) showPublicPreview();
  else get("profile-empty").hidden = false;

  if (!isInvitation && (requester || activeHelper || helper || isMinhAn || sampleMember)) {
    renderTags(get("member-tags"), profiles[memberId]);
    showActiveHelp();
    const section = sampleMember || location.hash === "#member-tags" ? "friends" : "help";
    document.querySelector(`.site-nav [data-nav="${section}"]`).setAttribute("aria-current", "location");
  }
})();
