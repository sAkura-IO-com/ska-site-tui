/** @jsxImportSource @opentui/solid */
import {
  createContext,
  useContext,
  createSignal,
  createEffect,
  type JSX,
} from "solid-js";
import type { ListedPostVo } from "../api/types";
import {
  contentCategories,
  DEFAULT_CONTENT_CATEGORY_ID,
} from "../api/categories";

interface PostContextValue {
  currentSource: () => string;
  setCurrentSource: (id: string) => void;
  currentCategory: () => string;
  setCurrentCategory: (id: string) => void;
  showPost: () => ListedPostVo | null;
  setShowPost: (post: ListedPostVo | null) => void;
}

const PostContext = createContext<PostContextValue>();

export function PostProvider(props: { children: JSX.Element }) {
  const [currentSource, setCurrentSource] = createSignal<string>("master");
  const [currentCategory, setCurrentCategory] = createSignal<string>(
    DEFAULT_CONTENT_CATEGORY_ID,
  );
  const [showPost, setShowPost] = createSignal<ListedPostVo | null>(null);

  // 分类列表从 ska-web 更新后，若当前分类已不存在则回到第一个分类
  createEffect(() => {
    const list = contentCategories();
    if (list.length === 0) return;
    if (!list.some((cat) => cat.id === currentCategory())) {
      setCurrentCategory(list[0]!.id);
    }
  });

  return (
    <PostContext.Provider
      value={{
        currentSource,
        setCurrentSource,
        currentCategory,
        setCurrentCategory,
        showPost,
        setShowPost,
      }}
    >
      {props.children}
    </PostContext.Provider>
  );
}

export function usePostContext() {
  const ctx = useContext(PostContext);
  if (!ctx) throw new Error("usePostContext must be used within a PostProvider");
  return ctx;
}
