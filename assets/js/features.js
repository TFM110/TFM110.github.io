(function () {
	"use strict";

	// Live date and time, age and copyright
	const datetime = document.getElementById("datetime");
	const dob = document.getElementById("dob");
	const copyrightYear = document.getElementById("copyright-year");
	const dateFormat = new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });
	const timeFormat = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", second: "2-digit", timeZoneName: "short" });
	let previousDate = "";

	function updateDateTime() {
		const now = new Date();
		const date = dateFormat.format(now);
		if (datetime) datetime.replaceChildren(date, document.createElement("br"), timeFormat.format(now));
		if (date === previousDate) return;
		previousDate = date;
		if (copyrightYear) copyrightYear.textContent = now.getFullYear();
		if (dob) {
			const birthDate = new Date(2003, 1, 28);
			let age = now.getFullYear() - birthDate.getFullYear();
			if (now.getMonth() < birthDate.getMonth() || (now.getMonth() === birthDate.getMonth() && now.getDate() < birthDate.getDate())) age--;
			if (now.getMonth() === 1 && now.getDate() === 28) dob.replaceChildren("Happy Birthday Tauseef!", document.createElement("br"), `You are now ${age} years old!`);
			else dob.textContent = age;
		}
	}
	updateDateTime();
	if (datetime || dob || copyrightYear) setInterval(updateDateTime, 1000);

	// Contact form
	const contactForm = document.getElementById("contact-form");
	const url = "https://script.google.com/macros/s/AKfycbyAQDr_PwlWDI_6sGqiTNkdc0T4BX8AWeLmCOtf3Iv-f9WlYh4m2XodInEuF42yutvcBQ/exec";
	if (contactForm) {
		const loading = contactForm.querySelector(".loading");
		const error = contactForm.querySelector(".error-message");
		const sent = contactForm.querySelector(".sent-message");
		const submit = contactForm.querySelector('[type="submit"]');
		let submitting = false;
		let successTimer;
		const showStatus = status => {
			[[loading, "loading"], [error, "error"], [sent, "sent"]].forEach(([element, name]) => {
				if (element) element.style.display = status === name ? "block" : "none";
			});
		};
		contactForm.addEventListener("submit", async event => {
			event.preventDefault();
			if (submitting) return;
			clearTimeout(successTimer);
			const captcha = contactForm.querySelector('[name="g-recaptcha-response"]') || document.getElementById("g-recaptcha-response");
			const token = captcha ? captcha.value : "";
			if (!token) { showStatus("error"); return; }
			const data = Object.fromEntries(new FormData(contactForm));
			data.gCaptchaResponse = token;
			submitting = true;
			if (submit) submit.disabled = true;
			contactForm.setAttribute("aria-busy", "true");
			showStatus("loading");
			try {
				const response = await fetch(url, {
					method: "POST",
					headers: { "Content-Type": "text/plain;charset=utf-8" },
					body: JSON.stringify(data)
				});
				if (!response.ok) throw new Error(`Form request failed: ${response.status}`);
				const result = await response.json();
				if (result && (result.success === false || result.status === "error" || result.result === "error")) throw new Error("Backend reported failure");
				contactForm.reset();
				showStatus("sent");
				successTimer = setTimeout(() => showStatus(null), 5000);
			} catch (err) {
				console.error("Contact form error:", err);
				showStatus("error");
			} finally {
				if (typeof grecaptcha !== "undefined" && typeof grecaptcha.reset === "function") {
					try { grecaptcha.reset(); } catch (err) { console.warn("reCAPTCHA reset failed", err); }
				}
				submitting = false;
				if (submit) submit.disabled = false;
				contactForm.removeAttribute("aria-busy");
			}
		});
	}

	// Last updated (latest repository commit)
	async function fetchLastUpdated() {
		const updatedDate = document.getElementById("updated-date");
		if (!updatedDate) return;
		try {
			const response = await fetch("https://api.github.com/repos/TFM110/TFM110.github.io/commits?per_page=1");
			if (!response.ok) throw new Error(`GitHub API returned ${response.status}`);
			const commits = await response.json();
			if (!Array.isArray(commits)) throw new Error("Unexpected GitHub response");
			if (!commits.length) { updatedDate.textContent = "No commits found."; return; }
			const date = new Date(commits[0].commit.committer.date);
			if (Number.isNaN(date.getTime())) throw new Error("Invalid commit date");
			updatedDate.textContent = date.toLocaleString(undefined, { year: "numeric", month: "long", day: "numeric", hour: "numeric", minute: "2-digit" });
		} catch (error) {
			console.error("Error fetching last updated date:", error);
			updatedDate.textContent = "Unable to retrieve update date.";
		}
	}
	fetchLastUpdated();
})();
