import styles from './Footer.module.scss'

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.inner}`}>
        <small className={styles.copyright}>
          © 2026 Использование любых материалов с данного ресурса возможно только
          после письменного согласия владельца авторских прав
        </small>
        <div className={styles.brand}>
          <span>WHITE<span className={styles.accent}>LABEL</span>IT</span>
        </div>
      </div>
    </footer>
  )
}
