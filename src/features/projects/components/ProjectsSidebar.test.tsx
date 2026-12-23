import {
	cleanup,
	fireEvent,
	render,
	screen,
	waitFor,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Project } from "#/domain/project";
import { STORAGE_KEYS } from "#/shared/lib/storageKeys";
import ProjectsSidebar from "./ProjectsSidebar";

const SAMPLE_PROJECTS: Project[] = [
	{ id: "p1", name: "General", createdAt: "2026-11-01T00:00:00Z" },
	{
		id: "p2",
		name: "Backend API",
		icon: "lucide:code",
		createdAt: "2026-11-02T00:00:00Z",
	},
	{
		id: "p3",
		name: "Diseño UI",
		icon: "emoji:🎨",
		createdAt: "2026-11-03T00:00:00Z",
	},
	{ id: "p4", name: "Marketing", createdAt: "2026-11-04T00:00:00Z" },
	{ id: "p5", name: "Infraestructura", createdAt: "2026-11-05T00:00:00Z" },
];

describe("ProjectsSidebar", () => {
	const setCurrentProjectId = vi.fn();
	const setSearchQuery = vi.fn();
	const onCreateProject = vi.fn();
	const handleDeleteProject = vi.fn();

	beforeEach(() => {
		vi.clearAllMocks();
		onCreateProject.mockResolvedValue(undefined);
		window.localStorage.clear();
	});

	afterEach(() => {
		cleanup();
	});

	const renderSidebar = (overrides = {}) =>
		render(
			<ProjectsSidebar
				projects={SAMPLE_PROJECTS}
				currentProjectId="all"
				setCurrentProjectId={setCurrentProjectId}
				searchQuery=""
				setSearchQuery={setSearchQuery}
				totalTaskCount={12}
				taskCountByProject={{ p1: 4, p2: 3, p3: 2, p4: 2, p5: 1 }}
				onCreateProject={onCreateProject}
				handleDeleteProject={handleDeleteProject}
				{...overrides}
			/>,
		);

	it("renders Tablero General without duplicating the default General project, and omits inline delete arrows", () => {
		renderSidebar();

		expect(screen.getAllByText("Tablero General").length).toBeGreaterThan(0);
		expect(screen.queryByText("General")).toBeNull();
		for (const project of SAMPLE_PROJECTS.slice(1)) {
			expect(screen.getByText(project.name)).toBeTruthy();
		}
		expect(screen.queryByText("Más")).toBeNull();
		expect(
			screen.queryByRole("button", { name: /Eliminar proyecto Marketing/i }),
		).toBeNull();
	});

	it("handles wheel scrolling across the entire sidebar container without leaking to page scroll", () => {
		renderSidebar({ currentProjectId: "p4" });

		const sidebar = screen.getByLabelText("Barra lateral de proyectos");
		const wheelEvent = new WheelEvent("wheel", {
			deltaY: 100,
			bubbles: true,
			cancelable: true,
		});
		sidebar.dispatchEvent(wheelEvent);

		expect(wheelEvent.defaultPrevented).toBe(true);
		expect(setCurrentProjectId).toHaveBeenCalledWith("p5");
	});

	it("opens ¿Qué vas a crear? popover and supports selecting a Lucide icon", async () => {
		renderSidebar();

		fireEvent.click(screen.getByRole("button", { name: /Nuevo Proyecto/i }));
		expect(
			screen.getByRole("dialog", { name: "¿Qué vas a crear?" }),
		).toBeTruthy();

		const input = screen.getByLabelText("Nombre del proyecto");
		fireEvent.change(input, { target: { value: "Roadmap Q4" } });
		fireEvent.click(screen.getByRole("button", { name: "Icono Cohete" }));
		fireEvent.click(screen.getByRole("button", { name: "Crear" }));

		await waitFor(() => {
			expect(onCreateProject).toHaveBeenCalledWith(
				"Roadmap Q4",
				"lucide:rocket",
			);
		});
		expect(
			screen.queryByRole("dialog", { name: "¿Qué vas a crear?" }),
		).toBeNull();
	});

	it("supports choosing a curated or custom emoji in the create popover", async () => {
		renderSidebar();

		fireEvent.click(screen.getByRole("button", { name: /Nuevo Proyecto/i }));
		fireEvent.change(screen.getByLabelText("Nombre del proyecto"), {
			target: { value: "Estudio" },
		});
		fireEvent.click(screen.getByRole("button", { name: "Emojis" }));
		fireEvent.change(screen.getByLabelText("Emoji personalizado"), {
			target: { value: "🦊" },
		});
		fireEvent.click(screen.getByRole("button", { name: "Crear" }));

		await waitFor(() => {
			expect(onCreateProject).toHaveBeenCalledWith("Estudio", "emoji:🦊");
		});
	});

	it("deletes the currently active project via the footer Trash button", () => {
		renderSidebar({ currentProjectId: "p4" });

		const deleteBtn = screen.getByRole("button", {
			name: /Eliminar Proyecto/i,
		});
		expect((deleteBtn as HTMLButtonElement).disabled).toBe(false);
		fireEvent.click(deleteBtn);
		expect(handleDeleteProject).toHaveBeenCalledWith("p4", "Marketing");
	});

	it("disables the footer delete button on Tablero General and General project", () => {
		renderSidebar({ currentProjectId: "all" });
		const deleteAllBtn = screen.getByRole("button", {
			name: /Eliminar Proyecto/i,
		}) as HTMLButtonElement;
		expect(deleteAllBtn.disabled).toBe(true);

		cleanup();

		renderSidebar({ currentProjectId: "p1" });
		const deleteGeneralBtn = screen.getByRole("button", {
			name: /Eliminar Proyecto/i,
		}) as HTMLButtonElement;
		expect(deleteGeneralBtn.disabled).toBe(true);
	});

	it("expands search from the magnifying glass in expanded sidebar and contracts on Enter", () => {
		renderSidebar();

		const searchBtn = screen.getByRole("button", { name: "Buscar notas" });
		expect(searchBtn.getAttribute("aria-expanded")).toBe("false");

		fireEvent.click(searchBtn);
		expect(searchBtn.getAttribute("aria-expanded")).toBe("true");

		const input = screen.getByPlaceholderText("Buscar notas...");
		fireEvent.change(input, { target: { value: "convex" } });
		expect(setSearchQuery).toHaveBeenCalledWith("convex");

		fireEvent.keyDown(input, { key: "Enter" });
		expect(searchBtn.getAttribute("aria-expanded")).toBe("false");
	});

	it("collapses, keeps the MorphIcon button mounted for morphing, and expands search directly from magnifying glass", () => {
		renderSidebar({ currentProjectId: "p2" });

		const toggleBtn = screen.getByRole("button", {
			name: "Colapsar barra lateral",
		});
		const morphSvgBefore = toggleBtn.querySelector("svg");
		expect(morphSvgBefore).toBeTruthy();

		fireEvent.click(toggleBtn);
		expect(window.localStorage.getItem(STORAGE_KEYS.SIDEBAR_COLLAPSED)).toBe(
			"true",
		);
		// Same SVG stays mounted so morphicons animates PanelLeftClose -> PanelLeftOpen
		expect(
			screen
				.getByRole("button", { name: "Expandir barra lateral" })
				.querySelector("svg"),
		).toBe(morphSvgBefore);
		expect(
			screen.getByRole("button", { name: "Diseño UI" }).textContent,
		).toContain("🎨");

		// Clicking search in compact mode unfurls the pill directly from the magnifying glass (no popover wrapper)
		const searchBtn = screen.getByRole("button", { name: "Buscar notas" });
		expect(searchBtn.getAttribute("aria-expanded")).toBe("false");
		fireEvent.click(searchBtn);
		expect(searchBtn.getAttribute("aria-expanded")).toBe("true");
		expect(
			screen.getByRole("button", { name: "Expandir barra lateral" }),
		).toBeTruthy();

		const compactInput = screen.getByPlaceholderText("Buscar notas...");
		fireEvent.change(compactInput, { target: { value: "urgente" } });
		expect(setSearchQuery).toHaveBeenCalledWith("urgente");

		// Pressing Enter contracts the search pill back to the magnifying glass
		fireEvent.keyDown(compactInput, { key: "Enter" });
		expect(searchBtn.getAttribute("aria-expanded")).toBe("false");

		const sidebar = screen.getByLabelText("Barra lateral de proyectos");
		expect(sidebar.className).toContain("z-30");
		fireEvent.wheel(sidebar, { deltaY: 100 });
		expect(setCurrentProjectId).toHaveBeenCalledWith("p3");

		fireEvent.click(
			screen.getByRole("button", { name: "Expandir barra lateral" }),
		);
		expect(window.localStorage.getItem(STORAGE_KEYS.SIDEBAR_COLLAPSED)).toBe(
			"false",
		);
	});

	it("opens and closes the streamlined mobile projects drawer without redundant search and supports touch-swiping ArcList", () => {
		const originalMatchMedia = window.matchMedia;
		window.matchMedia = vi.fn().mockImplementation((query: string) => ({
			matches: query === "(max-width: 1023px)",
			media: query,
			onchange: null,
			addEventListener: vi.fn(),
			removeEventListener: vi.fn(),
			addListener: vi.fn(),
			removeListener: vi.fn(),
			dispatchEvent: vi.fn(),
		}));

		try {
			renderSidebar();

			// Desktop sidebar should not be mounted on mobile viewports
			expect(screen.queryByLabelText("Barra lateral de proyectos")).toBeNull();

			fireEvent.click(
				screen.getByRole("button", { name: "Abrir panel de proyectos" }),
			);
			const drawer = screen.getByLabelText("Barra lateral de proyectos móvil");
			expect(drawer).toBeTruthy();

			// No redundant SearchBar inside the mobile drawer
			expect(
				drawer.querySelector('input[placeholder="Buscar notas..."]'),
			).toBeNull();

			// Vertical touch swipe cycles projects inside ArcList without closing the drawer
			const mobileArcNav = drawer.querySelector(
				'nav[aria-label="Selector de proyectos"]',
			);
			expect(mobileArcNav).toBeTruthy();
			if (mobileArcNav) {
				fireEvent.touchStart(mobileArcNav, {
					touches: [{ clientY: 300 }],
				});
				fireEvent.touchMove(mobileArcNav, {
					touches: [{ clientY: 240 }],
				});
				fireEvent.touchEnd(mobileArcNav);
				expect(setCurrentProjectId).toHaveBeenCalledWith("p2");
				expect(
					screen.getByLabelText("Barra lateral de proyectos móvil"),
				).toBeTruthy();
			}

			fireEvent.click(screen.getByRole("button", { name: "Cerrar panel" }));
			expect(
				screen.queryByLabelText("Barra lateral de proyectos móvil"),
			).toBeNull();
		} finally {
			window.matchMedia = originalMatchMedia;
		}
	});

	it("mounts directly in collapsed state from localStorage without triggering an initial width slide", () => {
		window.localStorage.setItem(STORAGE_KEYS.SIDEBAR_COLLAPSED, "true");
		renderSidebar();

		const sidebar = screen.getByLabelText("Barra lateral de proyectos");
		expect(sidebar.className).toContain("w-12");
		expect(sidebar.className).not.toContain("transition-[width]");
		expect(
			screen.getByRole("button", { name: "Expandir barra lateral" }),
		).toBeTruthy();

		// User interaction enables width transition
		fireEvent.click(
			screen.getByRole("button", { name: "Expandir barra lateral" }),
		);
		expect(sidebar.className).toContain("transition-[width]");
	});
});
