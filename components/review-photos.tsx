"use client";

import Image from "next/image";
import { useRef, useState } from "react";

type ReviewImage = { file: string; width: number; height: number };
const prefix = (process.env.NEXT_PUBLIC_BASE_PATH ?? "") + "/reviews/";

export function ReviewPhotos({ items }: { items: ReviewImage[] }) {
 const dialog = useRef<HTMLDialogElement>(null);
 const [index, setIndex] = useState(0);
 const step = (direction: number) => setIndex(current => (current + direction + items.length) % items.length);
 const review = items[index];
 if (!review) return null;

 return <>
  <ul className="review-strip" aria-label="Скриншоты отзывов">
   {items.map((item, i) => <li key={item.file}>
    <button type="button" aria-label={`Открыть отзыв ${i + 1}`} onClick={() => {
     setIndex(i);
     dialog.current?.showModal();
    }}>
     <Image src={prefix + item.file + ".webp"} width={item.width} height={item.height} alt=""/>
    </button>
   </li>)}
  </ul>
  <dialog ref={dialog} className="review-dialog" aria-labelledby="review-title" onKeyDown={event => {
   if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    event.preventDefault();
    step(event.key === "ArrowLeft" ? -1 : 1);
   }
  }}>
   <div className="review-toolbar">
    <span id="review-title" aria-live="polite">Отзыв {index + 1} из {items.length}</span>
    <button type="button" className="button" onClick={() => dialog.current?.close()}>Закрыть</button>
   </div>
   <Image src={prefix + review.file + ".webp"} width={review.width} height={review.height} alt={`Скриншот отзыва ${index + 1}`}/>
   <div className="review-toolbar">
    <button type="button" className="button" onClick={() => step(-1)}>Предыдущий</button>
    <button type="button" className="button" onClick={() => step(1)}>Следующий</button>
   </div>
  </dialog>
 </>;
}
