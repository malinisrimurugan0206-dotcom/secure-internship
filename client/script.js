const API_URL = "http://localhost:5000/api";

const internshipContainer = document.getElementById("internshipContainer");
const loading = document.getElementById("loading");
const errorMessage = document.getElementById("errorMessage");
const retryButton = document.getElementById("retryButton");

const applicationForm = document.getElementById("applicationForm");
const internshipSelect = document.getElementById("applicationInternship");
const formMessage = document.getElementById("formMessage");
const submitButton = document.getElementById("submitButton");

let internships = [];

async function loadInternships() {
    loading.hidden = false;
    errorMessage.hidden = true;
    internshipContainer.replaceChildren();

    try {
        const response = await fetch(
            `${API_URL}/internships?page=1&limit=100`
        );

        if (!response.ok) {
            throw new Error("Unable to load internships");
        }

        const data = await response.json();

        internships = data.internships || [];

        displayInternships();
        populateInternshipSelect();

    } catch (error) {
        errorMessage.hidden = false;
    } finally {
        loading.hidden = true;
    }
}

function displayInternships() {
    internshipContainer.replaceChildren();

    if (internships.length === 0) {
        internshipContainer.textContent = "No internships available.";
        return;
    }

    internships.forEach((internship) => {
        const card = document.createElement("div");
        card.className = "internship-card";

        const title = document.createElement("h3");
        title.textContent = internship.title;

        const company = document.createElement("p");
        company.textContent = `Company: ${internship.company}`;

        const location = document.createElement("p");
        location.textContent = `Location: ${internship.location}`;

        const category = document.createElement("p");
        category.textContent = `Category: ${internship.category}`;

        const button = document.createElement("button");
        button.type = "button";
        button.textContent = "Apply Now";

        button.addEventListener("click", () => {
            internshipSelect.value = String(internship.id);

            applicationForm.scrollIntoView({
                behavior: "smooth"
            });

            internshipSelect.focus();
        });

        card.append(title, company, location, category, button);
        internshipContainer.appendChild(card);
    });
}

function populateInternshipSelect() {
    internshipSelect.replaceChildren();

    const defaultOption = document.createElement("option");
    defaultOption.value = "";
    defaultOption.textContent = "Choose an internship";

    internshipSelect.appendChild(defaultOption);

    internships.forEach((internship) => {
        const option = document.createElement("option");
        option.value = internship.id;
        option.textContent = `${internship.title} - ${internship.company}`;

        internshipSelect.appendChild(option);
    });
}

retryButton.addEventListener("click", loadInternships);

applicationForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    formMessage.textContent = "";

    const internshipId = Number(internshipSelect.value);
    const applicantName = document.getElementById("applicantName").value.trim();
    const applicantEmail = document.getElementById("applicantEmail").value.trim();
    const coverLetter = document.getElementById("coverLetter").value.trim();

    if (
        !internshipId ||
        applicantName.length < 2 ||
        applicantName.length > 80 ||
        applicantEmail.length > 120 ||
        coverLetter.length < 20 ||
        coverLetter.length > 1000
    ) {
        formMessage.textContent = "Please enter valid application details.";
        return;
    }

    const applicationData = {
        internshipId,
        applicantName,
        applicantEmail,
        coverLetter
    };

    submitButton.disabled = true;
    submitButton.textContent = "Submitting...";

    try {
        const response = await fetch(`${API_URL}/applications`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(applicationData)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Application failed");
        }

        formMessage.textContent = "Application submitted successfully!";
        applicationForm.reset();

    } catch (error) {
        formMessage.textContent =
            error.message || "Network error. Please try again.";
    } finally {
        submitButton.disabled = false;
        submitButton.textContent = "Submit Application";
    }
});

loadInternships();