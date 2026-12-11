(function () {
	"use strict";

	const navbarLinks = [...document.querySelectorAll("#navbar .scrollto")];
	const backToTop = document.querySelector(".back-to-top");
	const toggle = document.querySelector(".mobile-nav-toggle");
	const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
	const desktop = window.matchMedia("(min-width: 1200px)");

	let scrollScheduled = false;

	// Find section by anchor
	const getSection = hash => {
		if (!hash || hash === "#") return null;

		try {
			return document.getElementById(decodeURIComponent(hash.slice(1)));
		} catch {
			return null;
		}
	};

	// Update active navigation and back-to-top button
	const updateScroll = () => {
		const position = window.scrollY + 200;
		const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 5;
		let activeLink = null;

		navbarLinks.forEach(link => {
			const section = getSection(link.hash);
			if (!section) return;

			const top = section.getBoundingClientRect().top + window.scrollY;

			if (position >= top) activeLink = link;
		});

		if (atBottom && navbarLinks.length) {
			activeLink = navbarLinks[navbarLinks.length - 1];
		}

		navbarLinks.forEach(link => {
			const active = link === activeLink;

			link.classList.toggle("active", active);

			if (active) link.setAttribute("aria-current", "location");
			else link.removeAttribute("aria-current");
		});

		if (backToTop) {
			backToTop.classList.toggle("active", window.scrollY > 100);
		}
	};

	// Limit scroll updates to one per animation frame
	const scheduleScrollUpdate = () => {
		if (scrollScheduled) return;

		scrollScheduled = true;

		requestAnimationFrame(() => {
			updateScroll();
			scrollScheduled = false;
		});
	};

	// Scroll to section
	const scrollToSection = section => {
		const top = section.getBoundingClientRect().top + window.scrollY;

		window.scrollTo({
			top: top,
			behavior: reducedMotion.matches ? "instant" : "smooth"
		});
	};

	// Mobile navigation
	const setMobileNav = open => {
		document.body.classList.toggle("mobile-nav-active", open);

		if (!toggle) return;

		toggle.setAttribute("aria-expanded", String(open));

		const icon = toggle.querySelector("i");

		if (icon) {
			icon.classList.toggle("bi-list", !open);
			icon.classList.toggle("bi-x", open);
		}
	};

	window.addEventListener("scroll", scheduleScrollUpdate, { passive: true });
	window.addEventListener("resize", scheduleScrollUpdate);

	if (toggle) {
		toggle.addEventListener("click", () => {
			setMobileNav(!document.body.classList.contains("mobile-nav-active"));
		});
	}

	desktop.addEventListener("change", event => {
		if (event.matches) setMobileNav(false);
	});

	document.addEventListener("keydown", event => {
		if (event.key === "Escape" && document.body.classList.contains("mobile-nav-active")) {
			setMobileNav(false);

			if (toggle) toggle.focus();
		}
	});

	// Internal navigation links
	document.addEventListener("click", event => {
		const link = event.target.closest('a[href^="#"]');

		if (!link || event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;

		if (link === backToTop) {
			event.preventDefault();

			setMobileNav(false);

			window.scrollTo({
				top: 0,
				behavior: reducedMotion.matches ? "instant" : "smooth"
			});

			return;
		}

		const section = getSection(link.hash);

		if (!section) return;

		event.preventDefault();

		setMobileNav(false);

		requestAnimationFrame(() => {
			scrollToSection(section);
		});
	});

	// Initialize website
	window.addEventListener("load", () => {

		// Preloader
		const preloader = document.getElementById("preloader");

		if (preloader) preloader.remove();

		// Typed text animation
		const typed = document.querySelector(".typed");

		if (typed) {
			const items = (typed.getAttribute("data-typed-items") || "")
				.split(",")
				.map(item => item.trim())
				.filter(Boolean);

			if (items.length) {
				if (reducedMotion.matches || typeof Typed === "undefined") {
					typed.textContent = items[items.length - 1];
				} else {
					new Typed(".typed", {
						strings: items,
						loop: true,
						typeSpeed: 75,
						backSpeed: 40,
						backDelay: 1500,
						startDelay: 500
					});
				}
			}
		}

		// Animate on scroll
		if (typeof AOS !== "undefined") {
			AOS.init({
				duration: 1000,
				easing: "ease-in-out",
				once: true,
				mirror: false,
				disable: reducedMotion.matches
			});
		} else {
			document.querySelectorAll("[data-aos]").forEach(element => {
				element.removeAttribute("data-aos");
			});
		}

		// Handle direct section links
		const section = getSection(window.location.hash);

		if (section) {
			requestAnimationFrame(() => {
				scrollToSection(section);
			});
		}

		updateScroll();
	});
})();