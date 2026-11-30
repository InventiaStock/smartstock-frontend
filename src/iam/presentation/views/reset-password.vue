<script setup>
import { computed, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import Button from 'primevue/button'
import InputText from 'primevue/inputtext'
import AlertBanner from '../../../shared/presentation/components/alert-banner.vue'
import AuthLayout from '../../../shared/presentation/components/auth-layout.vue'
import FormField from '../../../shared/presentation/components/form-field.vue'
import { useIamStore } from '../../application/iam.store.js'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const store = useIamStore()

const form = reactive({ password: '', confirm: '' })
const submitted = ref(false)
const done = ref(false)
const failure = ref('')

const token = computed(() => String(route.query.token ?? ''))
const linkProblem = computed(() => {
  if (failure.value === 'RESET_LINK_EXPIRED') return t('iam.resetPassword.expired')
  if (!token.value || failure.value === 'INVALID_RESET_TOKEN') return t('iam.resetPassword.invalid')
  return ''
})

const passwordError = computed(() =>
    submitted.value && form.password.length < 8 ? t('iam.resetPassword.short') : ''
)
const confirmError = computed(() =>
    submitted.value && form.confirm !== form.password ? t('iam.resetPassword.mismatch') : ''
)

async function submit() {
  submitted.value = true
  failure.value = ''
  if (form.password.length < 8 || form.confirm !== form.password) return

  const result = await store.resetPassword(token.value, form.password)
  if (result === 'OK') done.value = true
  else failure.value = result
}

function goToSignIn() {
  store.signOut()
  router.push('/sign-in')
}
</script>

<template>
  <AuthLayout>
    <section v-if="done" class="stack" aria-labelledby="done-title">
      <h1 id="done-title">{{ t('iam.resetPassword.successTitle') }}</h1>
      <p>{{ t('iam.resetPassword.successText') }}</p>
      <Button type="button" class="full" :label="t('iam.signIn.submit')" @click="goToSignIn" />
    </section>

    <section v-else-if="linkProblem" class="stack">
      <h1>{{ t('iam.resetPassword.title') }}</h1>
      <AlertBanner tone="error">{{ linkProblem }}</AlertBanner>
      <p>
        <router-link to="/forgot-password">{{ t('iam.resetPassword.requestNew') }}</router-link>
      </p>
    </section>

    <template v-else>
      <h1>{{ t('iam.resetPassword.title') }}</h1>
      <p class="ss-muted">{{ t('iam.resetPassword.subtitle') }}</p>
      <AlertBanner v-if="failure === 'ERROR'" tone="error">{{ t('shared.error') }}</AlertBanner>

      <form novalidate @submit.prevent="submit">
        <FormField id="password" :label="t('iam.resetPassword.password')" :error="passwordError">
          <InputText
              id="password"
              v-model="form.password"
              type="password"
              autocomplete="new-password"
              class="ss-field-full"
              :invalid="!!passwordError"
              :aria-invalid="!!passwordError"
              :aria-describedby="passwordError ? 'password-error' : undefined"
          />
        </FormField>

        <FormField id="confirm" :label="t('iam.resetPassword.confirm')" :error="confirmError">
          <InputText
              id="confirm"
              v-model="form.confirm"
              type="password"
              autocomplete="new-password"
              class="ss-field-full"
              :invalid="!!confirmError"
              :aria-invalid="!!confirmError"
              :aria-describedby="confirmError ? 'confirm-error' : undefined"
          />
        </FormField>

        <Button type="submit" class="full" :label="t('iam.resetPassword.submit')" :loading="store.loading" />
      </form>
    </template>
  </AuthLayout>
</template>

<style scoped>
.full {
  width: 100%;
}

.stack {
  display: grid;
  gap: 0.75rem;
}
</style>