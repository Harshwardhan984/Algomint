const fs = require('fs');
const path = require('path');

const profilePath = path.join(__dirname, 'src/dashboard/Profile.tsx');
let profile = fs.readFileSync(profilePath, 'utf8');

profile = profile.replace(/resumeBase64/g, 'resumeUrl');
profile = profile.replace(
  /const toBase64[\s\S]*?\}\);/m,
  ''
);

const profileOldSave = `    let resumeUrl = savedResume?.base64 || "";
    let resumeName = savedResume?.name || "";

    if (resumeFile) {
      try {
        resumeUrl = await toBase64(resumeFile);
        resumeName = resumeFile.name;
      } catch (err) {
        console.error("Base64 conversion error:", err);
      }
    }`;

const profileNewSave = `    let resumeUrl = savedResume?.base64 || "";
    let resumeName = savedResume?.name || "";

    if (resumeFile) {
      try {
        const { uploadFile } = await import('../utils/api');
        resumeUrl = await uploadFile(resumeFile);
        resumeName = resumeFile.name;
      } catch (err) {
        console.error("Upload error:", err);
        return;
      }
    }`;

profile = profile.replace(profileOldSave, profileNewSave);
fs.writeFileSync(profilePath, profile, 'utf8');
console.log('Profile.tsx updated');

const assignmentsPath = path.join(__dirname, 'src/dashboard/Assignments.tsx');
let assignments = fs.readFileSync(assignmentsPath, 'utf8');

assignments = assignments.replace(/submissionFile/g, 'submissionUrl');

const assignOldSubmit = `      const base64Str = await toBase64(file);

      const res = await apiFetch("/dashboard/assignments/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: token,
        },
        body: JSON.stringify({
          assignmentId: selected.assignmentId,
          courseSlug: activeCourse,
          submissionUrl: base64Str,
          submissionFileName: file.name,
        }),
      });`;

const assignNewSubmit = `      const { uploadFile } = await import('../utils/api');
      const submissionUrlValue = await uploadFile(file);

      const res = await apiFetch("/dashboard/assignments/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: token,
        },
        body: JSON.stringify({
          assignmentId: selected.assignmentId,
          courseSlug: activeCourse,
          submissionUrl: submissionUrlValue,
          submissionFileName: file.name,
        }),
      });`;

assignments = assignments.replace(assignOldSubmit, assignNewSubmit);
assignments = assignments.replace(/submissionFileName/g, 'submissionFileName'); // (No-op just to be sure)
assignments = assignments.replace(
  /const toBase64[\s\S]*?\}\);/m,
  ''
);

fs.writeFileSync(assignmentsPath, assignments, 'utf8');
console.log('Assignments.tsx updated');
