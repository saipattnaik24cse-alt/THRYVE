
class UserProfile {
  constructor(name, email, age) {
    this.name = name;
    this.email = email;
    this.age = age;
  }

  updateProfile(name, email, age) {
    this.name = name;
    this.email = email;
    this.age = age;
    alert(`Profile Updated:\nName: ${this.name}\nEmail: ${this.email}\nAge: ${this.age}`);
  }
}

class ProgressTracker extends UserProfile {
  constructor(name, email, age, progress = 0) {
    super(name, email, age);
    this.progress = progress;
  }

  increaseProgress() {
    if (this.progress < 100) {
      this.progress += 10;
      document.getElementById("progressText").innerText = `Progress: ${this.progress}%`;
    } else {
      alert("You already reached 100% progress!");
    }
  }
}

const user = new ProgressTracker("Guest", "guest@example.com", 0);

document.getElementById("saveProfile").addEventListener("click", () => {
  const name = document.getElementById("name").value;
  const email = document.getElementById("email").value;
  const age = document.getElementById("age").value;
  user.updateProfile(name, email, age);
});

document.getElementById("increaseProgress").addEventListener("click", () => {
  user.increaseProgress();
});
