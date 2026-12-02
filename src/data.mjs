const sectionTitles = {
  experience: { "zh-CN": "工作与实习经历", en: "Experience" },
  projects: { "zh-CN": "项目经历", en: "Projects" },
  education: { "zh-CN": "教育背景", en: "Education" },
  skills: { "zh-CN": "专业技能", en: "Skills" },
  activities: { "zh-CN": "活动与志愿服务", en: "Activities & Volunteering" },
  awards: { "zh-CN": "荣誉与奖项", en: "Honors & Awards" },
  credentials: { "zh-CN": "资质与证书", en: "Credentials" },
  publications: { "zh-CN": "发表与研究", en: "Publications & Research" },
  overview: { "zh-CN": "补充经历", en: "Additional Qualifications" },
};

function invalid(path, message) {
  throw new Error(`${path} · ${message}`);
}

function record(value, path) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    invalid(path, "应填写 JSON 对象");
  }
  return value;
}

function list(value, path, required = false) {
  if (!Array.isArray(value) || (required && value.length === 0)) {
    invalid(path, required ? "应填写至少一个条目" : "应填写 JSON 数组");
  }
  return value;
}

function line(value, path) {
  if (typeof value !== "string" || !value.trim()) {
    invalid(path, "应填写非空文字");
  }
  return value.trim();
}

function localized(value, path, language) {
  const fields = record(value, path);
  const chinese = line(fields["zh-CN"], `${path}.zh-CN`);
  const english = line(fields.en, `${path}.en`);
  return language === "zh-CN" ? chinese : english;
}

function optionalLine(value, path) {
  return value === undefined ? undefined : line(value, path);
}

function section(value, path) {
  if (typeof value !== "string" || !Object.hasOwn(sectionTitles, value)) {
    invalid(path, "应为 " + Object.keys(sectionTitles).join("、") + " 中的章节");
  }
  return value;
}

function contactUrl(value, path) {
  const text = line(value, path);
  let url;
  try {
    url = new URL(text);
  } catch {
    invalid(path, "应填写完整链接，例如 https://example.com");
  }
  if (!["https:", "http:", "mailto:", "tel:"].includes(url.protocol)) {
    invalid(path, "链接应使用 https、http、mailto 或 tel");
  }
  return text;
}

export function parseResume(profile, variant) {
  record(profile, "profile");
  record(variant, "variant");
  if (profile.schemaVersion !== 1) invalid("profile.schemaVersion", "应为数字 1");
  if (variant.schemaVersion !== 1) invalid("variant.schemaVersion", "应为数字 1");

  const { language } = variant;
  if (language !== "zh-CN" && language !== "en") {
    invalid("variant.language", "应为 zh-CN 或 en");
  }
  const layoutDensity = variant.layoutDensity === undefined ? "auto" : variant.layoutDensity;
  if (!["auto", "standard", "compact"].includes(layoutDensity)) {
    invalid("variant.layoutDensity", "应为 auto、standard 或 compact");
  }

  const target = record(variant.target, "variant.target");
  if (target.company !== undefined) line(target.company, "variant.target.company");
  line(target.role, "variant.target.role");

  const basics = record(profile.basics, "profile.basics");
  const name = localized(basics.name, "profile.basics.name", language);
  const location = basics.location === undefined ? undefined :
    localized(basics.location, "profile.basics.location", language);
  const headline = variant.headline === undefined ? undefined :
    line(variant.headline, "variant.headline");
  const byline = basics.byline === undefined ? undefined : localized(basics.byline, "profile.basics.byline", language);
  const edition = optionalLine(variant.edition, "variant.edition");
  const contacts = list(basics.contacts === undefined ? [] : basics.contacts, "profile.basics.contacts")
    .map((item, index) => {
      const path = `profile.basics.contacts[${index}]`;
      const contact = record(item, path);
      const label = localized(contact.label, `${path}.label`, language);
      const value = line(contact.value, `${path}.value`);
      const url = contact.url === undefined ? undefined : contactUrl(contact.url, `${path}.url`);
      return { label, value, url };
    });

  const facts = new Map();
  list(profile.facts, "profile.facts", true).forEach((item, index) => {
    const path = `profile.facts[${index}]`;
    const fact = record(item, path);
    const id = line(fact.id, `${path}.id`);
    if (facts.has(id)) invalid(`${path}.id`, `事实 ID 已使用「${id}」`);

    const type = section(fact.section, `${path}.section`);
    const title = localized(fact.title, `${path}.title`, language);
    const subtitle = fact.subtitle === undefined ? undefined :
      localized(fact.subtitle, `${path}.subtitle`, language);
    const date = fact.date === undefined ? undefined : line(fact.date, `${path}.date`);
    const factLocation = fact.location === undefined ? undefined :
      localized(fact.location, `${path}.location`, language);

    const badge = fact.badge === undefined ? undefined : localized(fact.badge, path + ".badge", language);
    let link;
    if (fact.link !== undefined) {
      const source = record(fact.link, path + ".link");
      const url = contactUrl(source.url, path + ".link.url");
      if (!["http:", "https:"].includes(new URL(url).protocol)) invalid(path + ".link.url", "项目链接应使用 HTTP 或 HTTPS");
      link = { url, label: localized(source.label, path + ".link.label", language) };
    }
    const details = new Map();
    const metrics = new Map();
    list(fact.details === undefined ? [] : fact.details, `${path}.details`).forEach((value, detailIndex) => {
      const detailPath = `${path}.details[${detailIndex}]`;
      const detail = record(value, detailPath);
      const detailId = line(detail.id, `${detailPath}.id`);
      if (details.has(detailId)) invalid(`${detailPath}.id`, `事实要点 ID 已使用「${detailId}」`);
      details.set(detailId, localized(detail.text, `${detailPath}.text`, language));
      if (detail.metric !== undefined) {
        const metric = record(detail.metric, detailPath + ".metric");
        metrics.set(detailId, {
          value: localized(metric.value, detailPath + ".metric.value", language),
          label: localized(metric.label, detailPath + ".metric.label", language),
        });
      }
    });
    facts.set(id, { id, type, title, subtitle, date, location: factLocation, badge, link, details, metrics });
  });

  const usedTypes = new Set();
  const usedFacts = new Set();
  const sections = list(variant.sections, "variant.sections", true).map((value, index) => {
    const sectionPath = `variant.sections[${index}]`;
    const item = record(value, sectionPath);
    const type = section(item.type, `${sectionPath}.type`);
    if (usedTypes.has(type)) invalid(`${sectionPath}.type`, `章节已出现「${type}」`);
    usedTypes.add(type);

    const entries = list(item.entries, `${sectionPath}.entries`, true).map((value, entryIndex) => {
      const entryPath = `${sectionPath}.entries[${entryIndex}]`;
      const entry = record(value, entryPath);
      const factId = line(entry.factId, `${entryPath}.factId`);
      const fact = facts.get(factId);
      if (!fact) invalid(`${entryPath}.factId`, `底稿中找不到事实 ID「${factId}」`);
      if (type !== "overview" && fact.type !== type) invalid(`${entryPath}.factId`, `事实「${factId}」属于 ${fact.type} 章节`);
      if (usedFacts.has(factId)) invalid(`${entryPath}.factId`, `事实已选用「${factId}」`);
      usedFacts.add(factId);

      const bullets = list(entry.bullets === undefined ? [] : entry.bullets, `${entryPath}.bullets`)
        .map((value, bulletIndex) => {
          const bulletPath = `${entryPath}.bullets[${bulletIndex}]`;
          const bullet = record(value, bulletPath);
          const detailId = line(bullet.detailId, `${bulletPath}.detailId`);
          if (!fact.details.has(detailId)) {
            invalid(`${bulletPath}.detailId`, `事实「${factId}」中找不到要点 ID「${detailId}」`);
          }
          return line(bullet.text, `${bulletPath}.text`);
        });

      const hasFactEvidence = fact.details.size > 0 || Boolean(fact.subtitle);
      const entryTitle = optionalLine(entry.title, `${entryPath}.title`);
      const entrySubtitle = optionalLine(entry.subtitle, `${entryPath}.subtitle`);
      const entryBadge = optionalLine(entry.badge, `${entryPath}.badge`);
      if (entrySubtitle !== undefined && !hasFactEvidence) {
        invalid(`${entryPath}.subtitle`, `事实「${factId}」缺少底稿要点或副标题，不能仅在岗位版补充描述`);
      }
      if (entryBadge !== undefined && !hasFactEvidence && !fact.badge) {
        invalid(`${entryPath}.badge`, `事实「${factId}」缺少底稿支撑，不能仅在岗位版补充标签`);
      }

      const { id, date, location, link } = fact;
      return {
        id,
        title: entryTitle ?? fact.title,
        subtitle: entrySubtitle ?? fact.subtitle,
        date,
        location,
        badge: entryBadge ?? fact.badge,
        link,
        bullets,
      };
    });
    return { type, title: optionalLine(item.title, sectionPath + ".title") ?? sectionTitles[type][language], entries };
  });

  const input = variant.highlight === undefined ? undefined : record(variant.highlight, "variant.highlight");
  const requestedId = input ? line(input.factId, "variant.highlight.factId") : undefined;
  const selected = sections.flatMap(({ entries }) => entries);
  const hasEvidence = (entry) => entry.bullets.length > 0 || facts.get(entry.id).details.size > 0 || Boolean(entry.subtitle);
  const featured = requestedId ? selected.find(({ id }) => id === requestedId) : selected.find(hasEvidence);
  if (!featured || !hasEvidence(featured)) {
    invalid(requestedId ? "variant.highlight.factId" : "variant.sections",
      "请选择一项有已核实描述的履历作为重点，或补充底稿要点");
  }

  const ids = list(input?.detailIds === undefined ? [] : input.detailIds, "variant.highlight.detailIds");
  if (ids.length > 3 || new Set(ids).size !== ids.length) {
    invalid("variant.highlight.detailIds", "最多填写 3 个不同的成果要点");
  }
  const fact = facts.get(featured.id);
  const metrics = ids.map((value, index) => {
    const path = "variant.highlight.detailIds[" + index + "]";
    const detailId = line(value, path);
    const metric = fact.metrics.get(detailId);
    if (!metric) invalid(path, "该事实要点缺少已记录的量化成果");
    return metric;
  });
  const highlight = { factId: featured.id, caption: optionalLine(input?.caption, "variant.highlight.caption"), metrics };
  if (!featured.bullets.length && fact.details.size) featured.bullets = [[...fact.details.values()][0]];
  const index = sections.findIndex(({ entries }) => entries.includes(featured));
  const [first] = sections.splice(index, 1);
  first.entries.splice(first.entries.indexOf(featured), 1);
  first.entries.unshift(featured);
  sections.unshift(first);
  for (const entry of selected) {
    if (entry !== featured) entry.bullets = entry.bullets.slice(0, 1);
  }

  return { language, name, location, headline, byline, edition, contacts, sections, highlight, layoutDensity };
}
