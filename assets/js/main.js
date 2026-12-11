(function () {
	"use strict";

	const navbarLinks = [...document.querySelectorAll("#navbar .scrollto")];
	const backToTop = document.querySelector(".back-to-top");
	const toggle = document.querySelector(".mobile-nav-toggle");
	const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
	const desktop = window.matchMedia("(min-width: 992px)");

	const getSection = hash => {
		if (!hash || hash === "#") return null;
		try {
			return document.getElementById(decodeURIComponent(hash.slice(1)));
		} catch {
			return null;
		}
	};

	const updateScroll = () => {
		const position = window.scrollY + 200;
		navbarLinks.forEach(link => {
			const section = getSection(link.hash);
			const top = section ? section.getBoundingClientRect().top + window.scrollY : 0;
			const active = !!section && position >= top && position < top + section.offsetHeight;
			link.classList.toggle("active", active);
			if (active) link.setAttribute("aria-current", "location");
			else link.removeAttribute("aria-current");
		});
		if (backToTop) backToTop.classList.toggle("active", window.scrollY > 100);
	};

	const scrollToSection = section => {
		section.scrollIntoView({ behavior: reducedMotion.matches ? "instant" : "smooth", block: "start" });
	};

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

	window.addEventListener("scroll", updateScroll, { passive: true });
	window.addEventListener("resize", updateScroll);
	if (toggle) toggle.addEventListener("click", () => setMobileNav(!document.body.classList.contains("mobile-nav-active")));
	desktop.addEventListener("change", event => { if (event.matches) setMobileNav(false); });
	document.addEventListener("keydown", event => {
		if (event.key === "Escape" && document.body.classList.contains("mobile-nav-active")) {
			setMobileNav(false);
			if (toggle) toggle.focus();
		}
	});

	document.addEventListener("click", event => {
		const link = event.target.closest('a[href^="#"]');
		if (!link || event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
		if (link === backToTop) {
			event.preventDefault();
			window.scrollTo({ top: 0, behavior: reducedMotion.matches ? "instant" : "smooth" });
			return;
		}
		const section = getSection(link.hash);
		if (!section) return;
		event.preventDefault();
		setMobileNav(false);
		scrollToSection(section);
	});

	window.addEventListener("load", () => {
		const preloader = document.getElementById("preloader");
		if (preloader) preloader.remove();
		const typed = document.querySelector(".typed");
		if (typed) {
			const items = (typed.getAttribute("data-typed-items") || "").split(",").map(item => item.trim()).filter(Boolean);
			if (items.length) {
				if (reducedMotion.matches || typeof Typed === "undefined") typed.textContent = items[items.length - 1];
				else new Typed(".typed", {
					strings: items,
					loop: true,
					typeSpeed: 75,
					backSpeed: 40,
					backDelay: 1500,
					startDelay: 500
				});
			}
		}
		if (typeof AOS !== "undefined") AOS.init({
			duration: 1000,
			easing: "ease-in-out",
			once: true,
			mirror: false,
			disable: reducedMotion.matches
		});
		else document.querySelectorAll("[data-aos]").forEach(element => element.removeAttribute("data-aos"));
		const section = getSection(window.location.hash);
		if (section) scrollToSection(section);
		updateScroll();
	});
})();
