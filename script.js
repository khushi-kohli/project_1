document.addEventListener("DOMContentLoaded", function () {
  const searchButton = document.getElementById("searchbutton");
  const userInput = document.getElementById("userinput");
  const statsContainer = document.getElementById("statscontainer");
  const easyProgress = document.querySelector(".easyprogress");
  const mediumProgress = document.querySelector(".mediumprogress");
  const hardProgress = document.querySelector(".hardprogress");
  const easyLabel = document.getElementById("easylabel");
  const mediumLabel = document.getElementById("mediumlabel");
  const hardLabel = document.getElementById("hardlabel");
  const statsCard = document.querySelector(".statscard");

  function validateUsername(username) {
    if (username.trim() === "") {
      alert("Username should not be empty");
      return false;
    }
    const regex = /^[a-zA-Z0-9_]{1,16}$/;
    const isMatching = regex.test(username);
    if (!isMatching) {
      alert("Invalid username");
      userInput.focus();
    }
    return isMatching;
  }

  async function fetchUserDetails(username) {
    try {
      showLoader();
      searchButton.disabled = true;

      const proxyUrl = 'https://cors-anywhere.herokuapp.com/';
      const targetUrl = 'https://leetcode.com/graphql/';
      const headers = new Headers({ "content-type": "application/json" });
      const graphqlQuery = JSON.stringify({
        query: `
        query userSessionProgress($username: String!) {
          allQuestionsCount { difficulty count }
          matchedUser(username: $username) {
            submitStats {
              acSubmissionNum { difficulty count submissions }
              totalSubmissionNum { difficulty count submissions }
            }
          }
        }
        `,
        variables: { username: username }
      });

      const response = await fetch(proxyUrl + targetUrl, { method: "POST", headers, body: graphqlQuery });
      if (!response.ok) throw new Error("Unable to fetch user details");

      const data = await response.json();
      displayUserData(data);
    } catch (error) {
      console.error(error);
      statsCard.innerHTML = `<p style="color:red">No data found or invalid username</p>`;
    } finally {
      searchButton.disabled = false;
    }
  }

  function showLoader() {
    statsCard.innerHTML = `<p>Loading...</p>`;
  }

  function updateProgress(solved, total, label, circle) {
    const progressDegree = (solved / total) * 360;
    circle.style.setProperty("--progress-degree", `${progressDegree}deg`);
    label.textContent = `${solved}/${total}`;
  }

  function displayUserData(data) {
    const allCounts = data.data.allQuestionsCount;
    const solvedCounts = data.data.matchedUser.submitStats.acSubmissionNum;

    const totalEasy = allCounts[1].count;
    const totalMedium = allCounts[2].count;
    const totalHard = allCounts[3].count;

    const solvedEasy = solvedCounts[1].count;
    const solvedMedium = solvedCounts[2].count;
    const solvedHard = solvedCounts[3].count;

    updateProgress(solvedEasy, totalEasy, easyLabel, easyProgress);
    updateProgress(solvedMedium, totalMedium, mediumLabel, mediumProgress);
    updateProgress(solvedHard, totalHard, hardLabel, hardProgress);

    // Update stats card
    const totalSolved = solvedEasy + solvedMedium + solvedHard;
    statsCard.innerHTML = `
      <p><strong>Total Problems Solved:</strong> ${totalSolved}</p>
      <p><strong>Easy:</strong> ${solvedEasy} / ${totalEasy}</p>
      <p><strong>Medium:</strong> ${solvedMedium} / ${totalMedium}</p>
      <p><strong>Hard:</strong> ${solvedHard} / ${totalHard}</p>
    `;

    statsContainer.style.display = "block";
  }

  searchButton.addEventListener("click", () => {
    const username = userInput.value.trim();
    if (validateUsername(username)) {
      fetchUserDetails(username);
    }
  });
});

