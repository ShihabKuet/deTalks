// hooks/usePost.ts
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export function usePostLike(postId: string, initialCount: number) {
  const qc = useQueryClient();

  const { data: liked = false } = useQuery({
    queryKey: ["like", postId],
    queryFn:  async () => false, // initial state; server side determines this
    staleTime: Infinity,
  });

  const like = useMutation({
    mutationFn: () =>
      fetch(`/api/posts/${postId}/like`, { method: "POST" }).then((r) => r.json()),
    onSuccess: () => {
      qc.setQueryData(["like", postId], true);
    },
  });

  const unlike = useMutation({
    mutationFn: () =>
      fetch(`/api/posts/${postId}/like`, { method: "DELETE" }).then((r) => r.json()),
    onSuccess: () => {
      qc.setQueryData(["like", postId], false);
    },
  });

  return { liked, like: like.mutate, unlike: unlike.mutate };
}

export function useBookmark(postId: string) {
  const qc = useQueryClient();

  const { data: bookmarked = false } = useQuery({
    queryKey: ["bookmark", postId],
    queryFn:  () =>
      fetch(`/api/posts/${postId}/bookmark`)
        .then((r) => r.json())
        .then((d) => d.bookmarked as boolean),
  });

  const toggle = useMutation({
    mutationFn: () =>
      fetch(`/api/posts/${postId}/bookmark`, {
        method: bookmarked ? "DELETE" : "POST",
      }).then((r) => r.json()),
    onSuccess: () => {
      qc.setQueryData(["bookmark", postId], !bookmarked);
    },
  });

  return { bookmarked, toggle: toggle.mutate, toggling: toggle.isPending };
}
