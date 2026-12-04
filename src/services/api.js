const API_BASE = "/api";

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  if (!response.ok) {
    const payload = await response.json().catch(() => null);
    throw new Error(
      payload?.error?.message || `Request failed (${response.status})`,
    );
  }

  return response.json();
}

export const apiClient = {
  getModules: () => request("/modules"),
  getModuleUnits: (moduleId) => request(`/modules/${moduleId}/units`),
  getUnit: (unitId) => request(`/units/${unitId}`),
  getLesson: (unitId) => request(`/units/${unitId}/lesson`),
  getExamples: (unitId) => request(`/units/${unitId}/examples`),
  getExercises: (unitId) => request(`/units/${unitId}/exercises`),
  getAssessment: (unitId) => request(`/units/${unitId}/assessment`),
  validateAssessment: (unitId, answers) =>
    request(`/units/${unitId}/assessment/validate`, {
      method: "POST",
      body: JSON.stringify({ answers }),
    }),
  getChecklist: (unitId) => request(`/units/${unitId}/checklist`),
  getInterview: (unitId) => request(`/units/${unitId}/interview`),
};
