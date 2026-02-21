fetch("css/data/workouts.json")
  .then(response => response.json())
  .then(data => {
    const container = document.getElementById("workoutContainer");
    container.innerHTML = "";
    data.forEach(workout => {
      const card = document.createElement("div");
      card.classList.add("card");
      card.innerHTML = `
        <h3>${workout.title}</h3>
        <p>${workout.description}</p>
        <button onclick="window.location.href='runningworkout.html'">Start Workout</button>
      `;
      container.appendChild(card);
    });
  })
  .catch(error => console.error("Error loading workouts:", error));
