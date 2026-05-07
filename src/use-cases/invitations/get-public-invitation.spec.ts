import { beforeEach, describe, expect, it } from 'vitest'
import { InMemoryInvitationRepository } from '@/repositories/in-memory/in-memory-invitation.repository'
import { InvitationNotFoundError } from '@/use-cases/errors/invitation-not-found.error'
import { GetPublicInvitationUseCase } from './get-public-invitation'

describe('GetPublicInvitationUseCase', () => {
  let invitationRepository: InMemoryInvitationRepository
  let sut: GetPublicInvitationUseCase

  beforeEach(() => {
    invitationRepository = new InMemoryInvitationRepository()
    sut = new GetPublicInvitationUseCase(invitationRepository)
  })

  it('should return the public-safe invitation when it exists', async () => {
    invitationRepository.items.push({
      id: 'inv-1',
      email: 'jane@example.com',
      role: 'member',
      status: 'pending',
      expiresAt: new Date('2030-01-01'),
      organizationId: 'org-1',
      organizationName: 'Acme',
      organizationSlug: 'acme',
    })

    const { invitation } = await sut.execute({ invitationId: 'inv-1' })

    expect(invitation.id).toBe('inv-1')
    expect(invitation.email).toBe('jane@example.com')
    expect(invitation.organizationName).toBe('Acme')
    expect(invitation.organizationSlug).toBe('acme')
  })

  it('should throw InvitationNotFoundError when invitation does not exist', async () => {
    await expect(
      sut.execute({ invitationId: 'missing-id' }),
    ).rejects.toBeInstanceOf(InvitationNotFoundError)
  })
})
