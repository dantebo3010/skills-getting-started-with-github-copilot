document.addEventListener("DOMContentLoaded", () => {
  const activitiesList = document.getElementById("activities-list");
  const activitySelect = document.getElementById("activity");
  const signupForm = document.getElementById("signup-form");
  const messageDiv = document.getElementById("message");

  async function fetchActivities() {
    try {
      const response = await fetch("/activities");
      const activities = await response.json();
      activitiesList.innerHTML = "";
      activitySelect.innerHTML = `<option value="">-- Select an activity --</option>`;
      Object.entries(activities).forEach(([name, details]) => {
        const participants = details.participants || [];
        const participantsHtml = participants.length
          ? `<ul class="participants-list">${participants.map((email) => `<li class="participant"><span>${email}</span><button type="button" class="delete-participant" data-activity="${name}" data-email="${email}" title="Delete participant" aria-label="Unregister participant">🗑️</button></li>`).join("")}</ul>`
          : `<p class="no-participants">No participants yet.</p>`;
        const activityCard = document.createElement("div");
        activityCard.className = "activity-card";
        activityCard.innerHTML = `<h3>${name}</h3><p>${details.description}</p><p><strong>Schedule:</strong> ${details.schedule}</p><p><strong>Spots left:</strong> ${details.max_participants - participants.length}</p><div class="participants-section"><h4>Participants</h4>${participantsHtml}</div>`;
        activitiesList.appendChild(activityCard);
        const option = document.createElement("option");
        option.value = name;
        option.textContent = name;
        activitySelect.appendChild(option);
      });
    } catch (error) {
      console.error("Error fetching activities:", error);
      activitiesList.innerHTML = "<p>Failed to load activities. Please try again later.</p>";
    }
  }

  activitiesList.addEventListener("click", async (event) => {
    const button = event.target.closest(".delete-participant");
    if (!button) return;
    const activity = button.dataset.activity;
    const email = button.dataset.email;
    const response = await fetch(`/activities/${encodeURIComponent(activity)}/participants/${encodeURIComponent(email)}`, { method: "DELETE" });
    const result = await response.json();
    messageDiv.textContent = result.message || result.detail || "Participant removed";
    messageDiv.className = response.ok ? "success" : "error";
    messageDiv.classList.remove("hidden");
    await fetchActivities();
  });

  signupForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const email = document.getElementById("email").value;
    const activity = activitySelect.value;
    try {
      const response = await fetch(`/activities/${encodeURIComponent(activity)}/signup?email=${encodeURIComponent(email)}`, { method: "POST" });
      const result = await response.json();
      if (response.ok) {
        messageDiv.textContent = result.message;
        messageDiv.className = "success";
        signupForm.reset();
        await fetchActivities();
      } else {
        messageDiv.textContent = result.detail || "An error occurred";
        messageDiv.className = "error";
      }
    } catch (error) {
      messageDiv.textContent = "Failed to sign up. Please try again.";
      messageDiv.className = "error";
    }
    messageDiv.classList.remove("hidden");
    setTimeout(() => messageDiv.classList.add("hidden"), 5000);
  });

  fetchActivities();
});
