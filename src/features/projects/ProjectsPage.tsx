import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  projectSchema,
  type ProjectFormData,
} from "../../lib/validations/project.schema";

import {
  createProject,
  updateProject,
  getProjects,
  deleteProject,
  type Project,
} from "./projectService";

import { useAuth } from "../auth/AuthContext";

function ProjectsPage() {
  const { user } = useAuth();

  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProjectFormData>({
    resolver: zodResolver(projectSchema),
    defaultValues: {
      name: "",
      description: "",
    },
  });

  // Load projects
  useEffect(() => {
    if (!user) {
      setProjects([]);
      setLoading(false);
      return;
    }

    async function loadProjects() {
      try {
        setLoading(true);

        const data: Project[] = await getProjects(user!.id);

        setProjects(data);
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Failed to load projects.",
        );
      } finally {
        setLoading(false);
      }
    }

    loadProjects();
  }, [user]);

  // Create project
  async function handleCreate(values: ProjectFormData) {
    if (!user) return;

    try {
      const project = await createProject(user.id, values);

      setProjects((current) => [project, ...current]);

      reset();

      toast.success("Project created successfully");
    } catch (error) {
      console.error("Create project error:", error);
      toast.error("Could not create project");
    }
  }

  // Edit project
  async function handleEdit(project: Project) {
    const newName = window.prompt("Enter the new project name:", project.name);

    if (!newName?.trim()) return;

    if (newName.trim() === project.name) return;

    try {
      const promise: Promise<Project> = updateProject(project.id, {
        name: newName.trim(),
      });

      const result = await toast.promise(promise, {
        loading: "Updating project...",
        success: "Project updated successfully!",
        error: "Failed to update project.",
      });

      const updated: Project =
        "unwrap" in result ? await result.unwrap() : result;

      setProjects((current) =>
        current.map((item) => (item.id === updated.id ? updated : item)),
      );
    } catch (error) {
      console.error("Update project error:", error);
    }
  }

  // Delete project
  async function handleDelete(projectId: string) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this project?",
    );

    if (!confirmed) return;

    try {
      const promise: Promise<void> = deleteProject(projectId);

      await toast.promise(promise, {
        loading: "Deleting project...",
        success: "Project deleted successfully!",
        error: "Failed to delete project.",
      });

      setProjects((current) =>
        current.filter((project) => project.id !== projectId),
      );
    } catch (error) {
      console.error("Delete project error:", error);
    }
  }

  return (
    <main className="min-h-screen p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <header>
          <h1 className="text-3xl font-bold">My Projects</h1>

          <p className="text-gray-500 mt-2">
            Manage all your projects in one place.
          </p>
        </header>

        {/* Create Project Form */}

        <form onSubmit={handleSubmit(handleCreate)} className="space-y-4">
          <div>
            <label
              htmlFor="name"
              className="mb-1 block text-sm font-medium text-gray-700"
            >
              Project name
            </label>

            <input
              id="name"
              {...register("name")}
              placeholder="Enter project name"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-gray-500"
            />

            {errors.name && (
              <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="description"
              className="mb-1 block text-sm font-medium text-gray-700"
            >
              Description
            </label>

            <textarea
              id="description"
              {...register("description")}
              placeholder="Describe your project"
              rows={4}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-gray-500"
            />

            {errors.description && (
              <p className="mt-1 text-sm text-red-600">
                {errors.description.message}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
          >
            {isSubmitting ? "Creating..." : "Create project"}
          </button>
        </form>

        {/* Projects List */}
        <section className="space-y-4">
          <h2 className="text-xl font-semibold">Your projects</h2>

          {loading ? (
            <p className="text-gray-500">Loading projects...</p>
          ) : projects.length === 0 ? (
            <p className="text-gray-500">
              You haven't created any projects yet.
            </p>
          ) : (
            <div className="space-y-3">
              {projects.map((project) => (
                <article
                  key={project.id}
                  className="border rounded-lg p-5 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <h3 className="font-semibold">{project.name}</h3>

                    <p className="text-gray-500 text-sm">
                      {project.description || "No description"}
                    </p>
                  </div>

                  <div className="flex gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleEdit(project)}
                      className="border rounded-md px-3 py-2 hover:bg-gray-50"
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(project.id)}
                      className="border border-red-300 text-red-600 rounded-md px-3 py-2 hover:bg-red-50"
                    >
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

export default ProjectsPage;
