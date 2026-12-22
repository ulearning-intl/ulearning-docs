const directoryRoles = new Map([
  ["teacher", "teacher"],
  ["student", "student"],
  ["admin", "admin"],
  ["administrator", "admin"],
  ["reviewer", "supervisor"],
  ["supervisor", "supervisor"],
]);
const quickStartRoles = new Map([
  ["quick-start-for-administrators", "admin"],
  ["quick-start-for-students", "student"],
  ["quick-start-for-teachers", "teacher"],
  ["quick-start-for-supervisors", "supervisor"],
]);

function getDocumentRole([product, section, child], quickStartSlug = child) {
  if (product === "uagent" && section === "moodle-ai-workbench") {
    return directoryRoles.get(child);
  }
  return section === "quick-start" ? quickStartRoles.get(quickStartSlug) : directoryRoles.get(section);
}

module.exports = { getDocumentRole };
