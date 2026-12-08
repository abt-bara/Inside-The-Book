import { useEffect, useRef, useState } from "react";
import {
  Link,
  useLoaderData,
  useNavigate,
  useRevalidator,
} from "react-router-dom";
import EditBookDialog from "../Components/EditBookDialog";
import BookImageCarousel from "../Components/BookImageCarousel";
import { useTheme } from "../Hooks/useTheme";
import userServices from "../api/UserServices";
import { booksPagePath } from "../services/pagePaths";
import type { Book } from "../types/Book";
import { useSettings } from "../Hooks/useSettings";

function BookDetailsPage() {
  const book = useLoaderData() as Book;
  const { theme } = useTheme();
  const { t } = useSettings();
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const deleteDialogRef = useRef<HTMLDialogElement>(null);
  const revalidator = useRevalidator();
  const navigate = useNavigate();
  const volumeCount = book.vols?.length ?? 0;
  const metadata = [
    [t("Author"), book.author],
    [t("Editor"), book.editor],
    [t("Distributor"), book.distributor],
    [
      t("Number of volumes"),
      `${volumeCount} ${t(volumeCount === 1 ? "volume" : "volumes")}`,
    ],
    [t("Publication year"), book.year],
  ];

  useEffect(() => {
    const dialog = deleteDialogRef.current;
    if (!dialog) return;

    if (isDeleteDialogOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isDeleteDialogOpen && dialog.open) {
      dialog.close();
    }
  }, [isDeleteDialogOpen]);

  const deleteBook = async () => {
    setIsDeleting(true);
    setDeleteError("");
    try {
      await userServices.deleteBook(book.id);
      navigate(booksPagePath, { replace: true });
    } catch (error) {
      setDeleteError(
        error instanceof Error
          ? t(error.message)
          : t("The book could not be deleted. Please try again."),
      );
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <main className="book-details-page">
      <div className="book-details-page__toolbar">
        <Link className="book-details-back" to={booksPagePath}>
          <span aria-hidden="true">←</span> {t("All books")}
        </Link>
        <div className="book-details-page__actions">
          <button
            className="book-details-edit"
            type="button"
            aria-label={`${t("Edit book")}: ${book.title}`}
            onClick={() => setIsEditOpen(true)}
          >
            <span aria-hidden="true">✎</span> {t("Edit book")}
          </button>
          <button
            className="book-details-delete"
            type="button"
            aria-label={`${t("Delete book")}: ${book.title}`}
            onClick={() => {
              setDeleteError("");
              setIsDeleteDialogOpen(true);
            }}
            disabled={isDeleting}
          >
            <span aria-hidden="true">🗑 </span>
            {isDeleting ? t("Deleting…") : t("Delete book")}
          </button>
        </div>
      </div>
      <article
        className={`border-grad-glass bgrad-jade book-details-card book-details-card--${theme} entry-widget`}
      >
        <div className="book-details-card__cover">
          <BookImageCarousel
            images={book.images ?? []}
            label={`${book.title} cover`}
          />
        </div>
        <div
          className="divider-jade-v book-details-card__divider"
          aria-hidden="true"
        />
        <section
          className="book-details-card__content"
          aria-labelledby="book-title"
        >
          <span
            className={`book-status ${book.new ? "book-status--new" : "book-status--existing"}`}
            aria-label={`${t("Print status")}: ${t(book.new ? "New" : "Existing")}`}
          >
            {t("Print status")} · {t(book.new ? "New" : "Existing")}
          </span>
          <h1 id="book-title" className="book-details-card__title">
            {book.title}
          </h1>
          <dl className="book-metadata">
            {metadata.map(([label, value]) => (
              <div className="book-metadata__row" key={label}>
                <dt>{label}</dt>
                <dd>{value || t("Not provided")}</dd>
              </div>
            ))}
          </dl>
          {book.description && (
            <p className="book-details-card__description">{book.description}</p>
          )}
        </section>
      </article>
      {book.vols?.some((volume) => (volume.images?.length ?? 0) > 0) && (
        <section
          className="book-volumes"
          aria-label={`${book.title} — ${t("Volume images")}`}
        >
          <h2>{t("Volumes")}</h2>
          <div className="book-volumes__grid">
            {book.vols.map((volume) => (
              <article
                className="border-grad-glass bgrad-oasis hover-lift book-volume-card entry-widget"
                key={volume.id}
              >
                <h3>{volume.title || `Volume ${volume.number}`}</h3>
                <BookImageCarousel
                  images={volume.images ?? []}
                  label={volume.title || `Volume ${volume.number}`}
                />
              </article>
            ))}
          </div>
        </section>
      )}
      {isEditOpen && (
        <EditBookDialog
          bookId={book.id}
          onClose={() => setIsEditOpen(false)}
          onUpdated={() => revalidator.revalidate()}
        />
      )}
      <dialog
        className="delete-book-dialog"
        ref={deleteDialogRef}
        aria-labelledby="delete-book-title"
        aria-describedby="delete-book-description"
        onCancel={(event) => {
          event.preventDefault();
          setIsDeleteDialogOpen(false);
        }}
      >
        <h2 id="delete-book-title">{t("Delete book?")}</h2>
        <p id="delete-book-description">
          {t('Delete "{title}"? This cannot be undone.').replace(
            "{title}",
            book.title,
          )}
        </p>
        {deleteError && (
          <p className="delete-book-dialog__error" role="alert">
            {deleteError}
          </p>
        )}
        <div className="delete-book-dialog__actions">
          <button
            type="button"
            className="delete-book-dialog__cancel"
            autoFocus
            disabled={isDeleting}
            onClick={() => setIsDeleteDialogOpen(false)}
          >
            {t("Cancel")}
          </button>
          <button
            type="button"
            className="delete-book-dialog__confirm"
            disabled={isDeleting}
            onClick={deleteBook}
          >
            {isDeleting ? t("Deleting…") : t("Delete book")}
          </button>
        </div>
      </dialog>
    </main>
  );
}

export default BookDetailsPage;
