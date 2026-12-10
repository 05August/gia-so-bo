"""Quét các file .xlsx trong một thư mục (kể cả thư mục con) để lấy tên tài sản làm gợi ý.

Cách dùng (cần openpyxl):
    python3 scripts/extract-asset-names.py "/Users/augustt/A Hien" src/data/asset-names.ts

Lấy mọi ô chữ có dạng "Quyền sử dụng đất ... Thửa ..." hoặc bắt đầu bằng "Thửa đất số"
(được thêm tiền tố "Quyền sử dụng đất"), bỏ phần mô tả kiểu ". Tài sản tiếp giáp ...".
"""
import json
import os
import re
import sys
import warnings

import openpyxl

warnings.filterwarnings("ignore")


TRAILING_NOTE = re.compile(r"\s*\.\s+(Tài sản|Tiếp giáp).*$", re.IGNORECASE)


def to_asset_name(text: str) -> str | None:
    """Chuẩn hoá về dạng "Quyền sử dụng đất Thửa đất số ...", bỏ phần mô tả phía sau."""
    if not is_asset_name(text):
        return None
    text = TRAILING_NOTE.sub("", text).strip()
    if text.lower().startswith("thửa"):
        text = f"Quyền sử dụng đất {text}"
    return text


def is_asset_name(text: str) -> bool:
    lower = text.lower()
    if lower.startswith("quyền sử dụng đất") and "thửa" in lower:
        return True
    return lower.startswith("thửa đất số") and "tờ bản đồ" in lower


def main(root: str, out_path: str) -> None:
    names: set[str] = set()
    for dirpath, _, files in os.walk(root):
        for name in files:
            if not name.lower().endswith(".xlsx") or name.startswith("~$"):
                continue
            path = os.path.join(dirpath, name)
            try:
                wb = openpyxl.load_workbook(path, read_only=True, data_only=True)
            except Exception as exc:  # file hỏng/khoá: bỏ qua, báo ra stderr
                print(f"Bỏ qua {path}: {exc}", file=sys.stderr)
                continue
            for ws in wb.worksheets:
                for row in ws.iter_rows(values_only=True, max_col=40, max_row=600):
                    for value in row:
                        if isinstance(value, str):
                            text = re.sub(r"\s+", " ", value).strip()
                            asset = to_asset_name(text)
                            if asset:
                                names.add(asset)
            wb.close()

    ordered = sorted(names, key=str.lower)
    body = json.dumps(ordered, ensure_ascii=False, indent=2)
    with open(out_path, "w", encoding="utf-8") as fh:
        fh.write(f"// Sinh tự động bởi scripts/extract-asset-names.py — không sửa tay.\nexport const ASSET_NAMES: string[] = {body}\n")
    print(f"Đã ghi {len(ordered)} tên tài sản vào {out_path}")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
