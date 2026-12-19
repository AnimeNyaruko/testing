(function () {
  "use strict";

  const publicKey = "langthanhxuan.demo.public-profile.v1";
  const avatars = [
    { id: "dog", label: "Chó con" }, { id: "cat", label: "Mèo con" },
    { id: "rose", label: "Hoa hồng" }, { id: "rabbit", label: "Thỏ trắng" },
    { id: "duck", label: "Vịt con" }, { id: "turtle", label: "Rùa xanh" }
  ];

  function today() {
    const formatter = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Ho_Chi_Minh", year: "numeric", month: "numeric", day: "numeric"
    });
    return Object.fromEntries(formatter.formatToParts(new Date()).map(({ type, value }) => [type, Number(value)]));
  }

  function getAge(birth, now = today()) {
    const { day, month, year } = birth;
    if (!Number.isInteger(month) || month < 1 || month > 12 ||
        !Number.isInteger(year) || year < 1900 || year > now.year) return null;
    const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
    if (day !== null && (!Number.isInteger(day) || day < 1 || day > daysInMonth)) return null;
    const birthdayPending = month > now.month || (month === now.month && day !== null && day > now.day);
    return now.year - year - Number(birthdayPending);
  }

  function validAge(birth) {
    const age = getAge(birth);
    return age !== null && age >= 30 && age <= 60;
  }

  function isUploaded(avatar) {
    return typeof avatar === "string" && avatar.startsWith("data:image/jpeg;base64,");
  }

  function getAvatar(avatar) {
    return isUploaded(avatar) || avatars.some(item => item.id === avatar) ? avatar : "cat";
  }

  function phoneNumber(value) {
    const phone = value.trim().replace(/[\s().-]/g, "").replace(/^\+84/, "0");
    return /^0[35789]\d{8}$/.test(phone) ? phone : "";
  }

  function validEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  function getGender(value) {
    return ["Nam", "Nữ", "Khác"].includes(value) ? value : "";
  }

  function makeAvatar(document, avatar, label) {
    const value = getAvatar(avatar);
    if (isUploaded(value)) {
      const image = document.createElement("img");
      image.className = "square-avatar";
      image.src = value;
      image.alt = label;
      return image;
    }
    const sample = document.createElement("span");
    sample.className = "square-avatar avatar-" + value;
    sample.setAttribute("role", "img");
    sample.setAttribute("aria-label", label);
    return sample;
  }

  function publicData(profile, catalog) {
    return {
      name: profile.name,
      gender: getGender(profile.gender),
      age: getAge(profile.birth),
      residenceArea: profile.residenceArea,
      betaConfirmed: profile.betaConfirmed === true,
      tagCount: profile.selected.length,
      avatar: getAvatar(profile.avatar),
      tags: profile.selected.map(id => catalog.byId.get(id)).filter(tag => tag && !tag.private)
        .map(({ group, label }) => ({ group, label }))
    };
  }

  function isCompleteSnapshot(profile, catalog, plan = "standard") {
    if (profile?.betaConfirmed !== true || !Array.isArray(profile.tags) || !Number.isInteger(profile.tagCount)) return false;
    const publicTags = catalog.getPublicTags(profile.tags, plan);
    const total = publicTags.length + Math.max(0, profile.tagCount - profile.tags.length);
    return total >= catalog.minimum &&
      catalog.groups.filter(group => group.required).every(group => publicTags.some(tag => tag.group === group.id));
  }

  function readPublic() {
    try {
      return JSON.parse(localStorage.getItem(publicKey)) ?? {};
    } catch {
      return {};
    }
  }

  function savePublic(plan, profile, catalog, memberId) {
    try {
      const published = { ...publicData(profile, catalog), memberId };
      localStorage.setItem(publicKey, JSON.stringify({ ...readPublic(), [plan]: published }));
      return true;
    } catch {
      return false;
    }
  }

  const helpers = { avatars, getAge, validAge, isUploaded, getAvatar, makeAvatar, phoneNumber, validEmail, getGender, publicData, isCompleteSnapshot, readPublic, savePublic };
  if (typeof module === "object" && module.exports) {
    module.exports = helpers;
  } else {
    window.VillageProfile = helpers;
  }
})();
