(function () {
  "use strict";

  const form = document.getElementById("group-date-form");
  if (new URLSearchParams(location.search).has("gioi-thieu")) {
    form.closest("section").hidden = true;
    return;
  }

  const wallet = window.VillageSeeds;
  const matching = window.VillageMatching;
  const locked = document.getElementById("group-date-locked");
  const needsProfile = document.getElementById("group-date-profile");
  const status = document.getElementById("group-date-status");
  const goal = document.getElementById("group-date-goal");
  const age = document.getElementById("group-date-age");
  const activities = [...form.querySelectorAll('input[name="activity"]')];
  const storagePrefix = "langthanhxuan.demo.group-date.";
  const minimumMatches = 2;
  let loadedMember;

  for (const tag of window.VillageTags.tags.filter(tag => tag.group === "goals")) {
    goal.add(new Option(tag.label, tag.id));
  }

  function read(memberId) {
    try {
      return JSON.parse(localStorage.getItem(storagePrefix + memberId));
    } catch {
      return null;
    }
  }

  function showMatches(state, registration) {
    const matches = matching.groupDateMatches(state, registration);
    const ready = activities.filter(input => registration.activities.includes(input.value) &&
      matches?.[input.value === "nearby" ? "nearby" : "city"] >= minimumMatches);
    status.textContent = ready.length
      ? "Đã lưu đăng ký. Demo tìm thấy đủ hồ sơ phù hợp cho " +
        ready.map(input => input.labels[0].textContent.trim()).join(", ") + ". Chờ Làng chốt lịch trên Facebook."
      : "Đã lưu đăng ký. Đang chờ đủ bạn khác giới phù hợp.";
  }

  function render() {
    const state = wallet.read();
    const vip = wallet.vipStatus(state).active;
    const eligible = vip && matching.groupDateMatches(state, { goal: "", ageGap: 10 }) !== null;
    locked.hidden = vip;
    needsProfile.hidden = !vip || eligible;
    form.hidden = !eligible;
    if (!eligible || loadedMember === state.memberId) return;
    loadedMember = state.memberId;
    const registration = read(state.memberId);
    for (const input of activities) input.checked = registration?.activities.includes(input.value) ?? false;
    goal.value = registration?.goal ?? "";
    age.value = registration?.ageGap ?? 10;
    status.textContent = "";
    if (registration) showMatches(state, registration);
  }

  form.addEventListener("submit", event => {
    event.preventDefault();
    const state = wallet.read();
    const registration = {
      activities: activities.filter(input => input.checked).map(input => input.value),
      goal: goal.value,
      ageGap: age.valueAsNumber
    };
    if (!matching.groupDateMatches(state, registration)) {
      render();
      return;
    }
    if (!registration.activities.length) {
      status.textContent = "Chọn ít nhất một hoạt động để đăng ký.";
      activities[0].focus();
      return;
    }
    try {
      localStorage.setItem(storagePrefix + state.memberId, JSON.stringify(registration));
      showMatches(state, registration);
    } catch {
      status.textContent = "Trình duyệt chưa lưu được đăng ký. Vui lòng thử lại.";
    }
  });

  window.addEventListener("pageshow", render);
  window.addEventListener("focus", render);
  window.addEventListener("storage", event => {
    if (event.key?.startsWith(storagePrefix)) loadedMember = undefined;
    render();
  });
  window.addEventListener("village-profile-saved", () => {
    render();
    const state = wallet.read();
    const registration = read(state.memberId);
    if (!form.hidden && registration) showMatches(state, registration);
  });
  render();
})();
